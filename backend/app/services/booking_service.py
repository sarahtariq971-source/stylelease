"""Rental requests: request, cancel, accept and reject (FR-041 to FR-044, FR-047, UC-07 steps 1 to 5,
figure 5.5.8 with the accept/reject step of D17, figure 5.6 customer branch).

Figure 5.6: Rental Requested → (Availability verified) Pending Approval → Accepted / Rejected, and
Pending Approval → Cancelled (Customer cancels). Payment, handover and return come with F11 to F13.
"""
from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import Availability, Booking, ClothingListing, User
from app.models.enums import AccountStatus, BookingStatus, HandoverOption, ListingStatus
from app.schemas.booking import BookingRequestIn
from app.services import notification_service
from app.services.browse_service import SHOWN
from app.services.listing_service import ACTIVE_BOOKING, UPCOMING

# Requests are accepted up to 90 days ahead, so a calendar never has to look further.
MAX_AHEAD_DAYS = 90


def rent_for(price: int, days: int) -> int:
    """DECISIONS 7 Dec 2026: the 3-day price ÷ 3 × days, rounded to whole rupees (half up)."""
    return (price * days * 2 + 3) // 6


def _clash(db: Session, listing: ClothingListing, start: date, end: date, statuses: tuple,
           skip: int | None = None) -> str | None:
    """figure 5.5.8 checkAvailability(): the first taken day in start..end, or None when all are free.
    Both the start and the return day count, as on the provider's calendar. Locking reads, because
    a plain read would see the transaction's older snapshot and miss a booking saved a moment ago."""
    blocked = db.scalars(select(Availability).where(
        Availability.listing_id == listing.listing_id, Availability.is_available.is_(False),
        Availability.start_date <= end, Availability.end_date >= start).with_for_update())
    booked = db.scalars(select(Booking).where(
        Booking.listing_id == listing.listing_id, Booking.booking_status.in_(statuses),
        Booking.start_date <= end, Booking.end_date >= start, Booking.booking_id != (skip or 0)).with_for_update())
    starts = [r.start_date for r in [*blocked, *booked]]
    first = max(start, min(starts)) if starts else None
    return f"{first.day} {first:%b}" if first else None


def _lock_listing(db: Session, listing_id: int) -> ClothingListing | None:
    # Row lock: two requests or accepts for the same outfit run one after the other (NFR 4.3).
    return db.scalar(select(ClothingListing).where(ClothingListing.listing_id == listing_id).with_for_update())


def request(db: Session, customer: User, data: BookingRequestIn) -> Booking:
    """FR-042, FR-043: dates, handover and an optional note; refused when any day is taken (#179)."""
    listing = _lock_listing(db, data.listing_id)
    provider = db.get(User, listing.provider_id) if listing else None
    if listing is None or listing.listing_status not in SHOWN or provider.account_status != AccountStatus.ACTIVE:
        raise ApiError(404, "NOT_LISTED", "This outfit is no longer listed.")
    today = date.today()
    if data.start_date <= today or data.start_date > today + timedelta(days=MAX_AHEAD_DAYS):
        raise ApiError(422, "INVALID_DATES", f"Choose a start date from tomorrow up to {MAX_AHEAD_DAYS} days ahead.",
                       fields={"startDate": "Choose another date"})
    if data.handover_option not in (listing.handover_options or []):
        raise ApiError(422, "HANDOVER_NOT_OFFERED", "This provider doesn't offer that handover option.",
                       fields={"handoverOption": "Not offered"})
    if data.handover_option == HandoverOption.DELIVERY and not customer.location:
        raise ApiError(422, "NO_ADDRESS", "Add your address in your profile before asking for delivery.",
                       fields={"handoverOption": "Add your address first"})
    end = data.start_date + timedelta(days=data.days)
    taken = _clash(db, listing, data.start_date, end, UPCOMING)
    if taken:
        db.rollback()
        # figure 5.5.8 <<Item Unavailable>>, #179 and toast #405
        raise ApiError(409, "DATES_UNAVAILABLE", f"{taken} is already booked. Choose dates that don’t overlap the taken days.")
    booking = Booking(customer_id=customer.user_id, listing_id=listing.listing_id, start_date=data.start_date,
                      end_date=end, handover_option=data.handover_option, customer_note=data.customer_note,
                      booking_status=BookingStatus.PENDING_APPROVAL)
    db.add(booking)
    db.flush()
    notification_service.booking_event(db, booking, "REQUEST_NEW")
    db.commit()
    return booking


def get_for(db: Session, user: User, booking_id: int, lock: bool = False) -> Booking:
    """SRDS 4.2 item 9: only the booking's customer and the outfit's provider see a booking.
    lock: the outfit row is locked before the booking row, the same order as a new request, so two
    changes to one outfit wait for each other instead of deadlocking."""
    booking = db.scalar(select(Booking).where(Booking.booking_id == booking_id))
    if booking is None:
        raise ApiError(404, "NOT_FOUND", "Booking not found.")
    if lock:
        _lock_listing(db, booking.listing_id)
        db.refresh(booking, with_for_update=True)
    if user.user_id not in (booking.customer_id, booking.listing.provider_id):
        raise ApiError(403, "NOT_YOUR_BOOKING", "This booking belongs to someone else.")
    return booking


def _must_be(booking: Booking, *statuses: BookingStatus) -> None:
    if booking.booking_status not in statuses:
        raise ApiError(409, "WRONG_STATUS", "This booking has already moved on. Refresh to see its current status.")


def cancel_request(db: Session, customer: User, booking: Booking, reason: str | None) -> Booking:
    """#442, figure 5.6 "Customer cancels": only while the provider hasn't replied."""
    if booking.customer_id != customer.user_id:
        raise ApiError(403, "NOT_YOUR_BOOKING", "Only the customer can cancel this request.")
    _must_be(booking, BookingStatus.PENDING_APPROVAL)
    booking.booking_status, booking.cancel_reason = BookingStatus.CANCELLED, reason
    notification_service.booking_event(db, booking, "REQUEST_CANCELLED")
    db.commit()
    return booking


def _provider_only(provider: User, booking: Booking) -> None:
    if booking.listing.provider_id != provider.user_id:
        raise ApiError(403, "NOT_YOUR_BOOKING", "Only the outfit's provider can answer this request.")


def accept(db: Session, provider: User, booking: Booking) -> Booking:
    """FR-044, #450: the dates are checked again under the listing lock, so two accepted bookings
    can never overlap (NFR 4.3)."""
    _provider_only(provider, booking)
    _must_be(booking, BookingStatus.PENDING_APPROVAL)
    listing = _lock_listing(db, booking.listing_id)
    if booking.start_date <= date.today():
        raise ApiError(409, "DATES_PASSED", "The rental start date has passed. Reject this request instead.")
    taken = _clash(db, listing, booking.start_date, booking.end_date, ACTIVE_BOOKING, skip=booking.booking_id)
    if taken:
        db.rollback()
        raise ApiError(409, "DATES_UNAVAILABLE", f"{taken} is already taken by another booking or blocked by you.")
    booking.booking_status = BookingStatus.ACCEPTED
    notification_service.booking_event(db, booking, "BOOKING_ACCEPTED")
    db.commit()
    return booking


def reject(db: Session, provider: User, booking: Booking, reason: str | None) -> Booking:
    """#451: the reason is shared with the customer (D10)."""
    _provider_only(provider, booking)
    _must_be(booking, BookingStatus.PENDING_APPROVAL)
    booking.booking_status, booking.reject_reason = BookingStatus.REJECTED, reason
    notification_service.booking_event(db, booking, "BOOKING_REJECTED")
    db.commit()
    return booking

