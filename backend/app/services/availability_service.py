"""Availability calendar (FR-015, #299 to #302): blocked date ranges as Availability rows with
is_available = false, shown next to the listing's bookings. Both dates of a range count."""
from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import Availability, Booking, ClothingListing
from app.models.enums import BookingStatus, ListingStatus
from app.schemas.listing import AvailabilityIn, AvailabilityOut, BlockedSlot, CalendarBooking
from app.services.listing_service import UPCOMING

MAX_RANGE_DAYS = 365
BOOKING_WORDS = {BookingStatus.PENDING_APPROVAL: "a booking request", BookingStatus.ACCEPTED: "an accepted booking",
                 BookingStatus.PAYMENT_PENDING: "an accepted booking", BookingStatus.CONFIRMED: "a confirmed booking",
                 BookingStatus.RENTAL_ACTIVE: "an active rental"}


def _bookings(db: Session, listing_id: int, lock: bool = False) -> list[Booking]:
    # lock: a locking read sees a request saved a moment ago, which the transaction's snapshot may not.
    query = select(Booking).where(Booking.listing_id == listing_id, Booking.booking_status.in_(UPCOMING))
    return list(db.scalars((query.with_for_update() if lock else query).order_by(Booking.start_date)))


def short_name(name: str) -> str:
    # "Ayesha K." as #299 shows: the provider sees who booked without the full surname.
    parts = name.split()
    return f"{parts[0]} {parts[-1][0]}." if len(parts) > 1 else parts[0]


def days_label(start: date, end: date) -> str:
    """12–15 Dec, or 28 Dec – 2 Jan when the range crosses a month (design guidelines)."""
    if start == end:
        return f"{start.day} {start:%b}"
    if (start.month, start.year) == (end.month, end.year):
        return f"{start.day}–{end.day} {end:%b}"
    return f"{start.day} {start:%b} – {end.day} {end:%b}"


def get(db: Session, listing: ClothingListing) -> AvailabilityOut:
    blocked = [BlockedSlot(slot_no=s.slot_no, start_date=s.start_date, end_date=s.end_date)
               for s in listing.slots if not s.is_available]
    bookings = [CalendarBooking(booking_id=b.booking_id, start_date=b.start_date, end_date=b.end_date,
                                status=b.booking_status, customer_name=short_name(b.customer.name))
                for b in _bookings(db, listing.listing_id)]
    return AvailabilityOut(blocked=blocked, bookings=bookings)


def save(db: Session, listing: ClothingListing, data: AvailabilityIn) -> AvailabilityOut:
    """Replaces the blocked ranges. The listing row is locked first, so a booking saved at the same
    moment cannot slip into a range being blocked (NFR 4.3, no double bookings)."""
    if listing.listing_status == ListingStatus.REMOVED:
        raise ApiError(409, "LISTING_REMOVED", "This listing was removed. Restore it before editing.")
    existing = {(s.start_date, s.end_date) for s in listing.slots if not s.is_available}
    ranges = sorted({(r.start_date, r.end_date) for r in data.blocked})
    for start, end in ranges:
        if end < start:
            raise ApiError(422, "INVALID_DATES", "The end date must be on or after the start date.")
        if end - start > timedelta(days=MAX_RANGE_DAYS):
            raise ApiError(422, "INVALID_DATES", f"Block at most {MAX_RANGE_DAYS} days at a time.")
        if (start, end) not in existing and start < date.today():
            raise ApiError(422, "INVALID_DATES", "Dates in the past can't be blocked.")
    for (_, prev_end), (start, end) in zip(ranges, ranges[1:]):
        if start <= prev_end:
            raise ApiError(409, "ALREADY_BLOCKED", f"{days_label(start, end)} overlaps dates you already blocked.")
    for booking in _bookings(db, listing.listing_id, lock=True):
        for start, end in ranges:
            if (start, end) not in existing and start <= booking.end_date and booking.start_date <= end:
                # #301 booked-date conflict
                raise ApiError(409, "BOOKED_DATES",
                               f"{days_label(booking.start_date, booking.end_date)} have "
                               f"{BOOKING_WORDS[booking.booking_status]} (SL-B-{booking.booking_id:04d}) and "
                               "can't be blocked. Cancel the booking first if you really need to.")
    listing.slots[:] = [s for s in listing.slots if s.is_available]
    db.flush()
    next_no = max((s.slot_no for s in listing.slots), default=0)
    for i, (start, end) in enumerate(ranges, start=1):
        listing.slots.append(Availability(slot_no=next_no + i, start_date=start, end_date=end, is_available=False))
    db.commit()
    return get(db, listing)
