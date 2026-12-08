"""A paid rental from handover to completion (FR-047 to FR-049, figure 5.6 Confirmed → Rental Active
→ Returned → Completed and "Cancel before handover", figure 5.7 handover and return photos).
Refunds go through the payment gateway adapter (D1)."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import Booking, ClothingListing, User
from app.models.enums import BookingStatus as S
from app.models.enums import DepositStatus, ListingStatus, PhotoType
from app.payments import gateway
from app.services import notification_service

MIN_PHOTOS = 3
# Figure 5.6: the listing is Booked while one of these rentals exists (DECISIONS 7 Dec 2026).
HOLDS_LISTING = (S.CONFIRMED, S.RENTAL_ACTIVE, S.RETURNED, S.DAMAGE_REPORTED, S.DISPUTE_UNDER_REVIEW,
                 S.DISPUTE_RESOLVED)


def sync_listing(db: Session, listing: ClothingListing) -> None:
    """Active ↔ Booked (figure 5.6 "Rental confirmed" / "Item returned"); Flagged, Removed and Draft
    listings are left alone."""
    if listing.listing_status not in (ListingStatus.ACTIVE, ListingStatus.BOOKED):
        return
    db.flush()
    held = db.scalar(select(Booking.booking_id).where(Booking.listing_id == listing.listing_id,
                                                       Booking.booking_status.in_(HOLDS_LISTING)).limit(1))
    listing.listing_status = ListingStatus.BOOKED if held else ListingStatus.ACTIVE


def _must_be(booking: Booking, *statuses: S) -> None:
    if booking.booking_status not in statuses:
        raise ApiError(409, "WRONG_STATUS", "This booking has already moved on. Refresh to see its current status.")


def _provider_only(provider: User, booking: Booking) -> None:
    if booking.listing.provider_id != provider.user_id:
        raise ApiError(403, "NOT_YOUR_BOOKING", "Only the outfit's provider can do this.")


def _count(booking: Booking, kind: PhotoType) -> int:
    return sum(1 for p in booking.photos if p.photo_type == kind)


def cancel_paid(db: Session, customer: User, booking: Booking, reason: str | None) -> Booking:
    """#443, figure 5.6 "Cancel before handover": rent and deposit are refunded and the dates freed."""
    if booking.customer_id != customer.user_id:
        raise ApiError(403, "NOT_YOUR_BOOKING", "Only the customer can cancel this booking.")
    _must_be(booking, S.CONFIRMED)
    payment = booking.payment
    gateway.refund(booking.booking_id, payment.rental_amount + payment.deposit_amount)
    payment.deposit_status = DepositStatus.REFUNDED
    booking.booking_status, booking.cancel_reason = S.CANCELLED, reason
    sync_listing(db, booking.listing)
    notification_service.booking_event(db, booking, "BOOKING_CANCELLED")
    notification_service.booking_event(db, booking, "REFUND_SENT", amount=payment.rental_amount + payment.deposit_amount)
    db.commit()
    return booking


# Before handover (figure 5.6 "Cancel before handover"); the admin may cancel these (#460, F20, F21).
BEFORE_HANDOVER = (S.PENDING_APPROVAL, S.ACCEPTED, S.PAYMENT_PENDING, S.CONFIRMED)


def cancel_by_admin(db: Session, booking: Booking, reason: str) -> None:
    """#460 and a removed listing's future bookings (#458): a paid booking gets rent and deposit back
    through the gateway; both sides are told. The caller commits."""
    _must_be(booking, *BEFORE_HANDOVER)
    paid = booking.booking_status == S.CONFIRMED
    if paid:
        payment = booking.payment
        gateway.refund(booking.booking_id, payment.rental_amount + payment.deposit_amount)
        payment.deposit_status = DepositStatus.REFUNDED
    booking.booking_status, booking.cancel_reason = S.CANCELLED, reason
    sync_listing(db, booking.listing)
    notification_service.booking_event(db, booking, "ADMIN_CANCELLED")
    if paid:
        notification_service.booking_event(db, booking, "REFUND_SENT",
                                           amount=booking.payment.rental_amount + booking.payment.deposit_amount)


def hand_over(db: Session, user: User, booking: Booking) -> Booking:
    """#453 (provider) or "Mark as received" (customer): Confirmed → Rental Active, once at least
    three before photos are on record (figure 5.7)."""
    _must_be(booking, S.CONFIRMED)
    if _count(booking, PhotoType.BEFORE) < MIN_PHOTOS:
        raise ApiError(409, "PHOTOS_NEEDED", f"Upload at least {MIN_PHOTOS} handover photos first.")
    booking.booking_status = S.RENTAL_ACTIVE
    notification_service.booking_event(db, booking, "RENTAL_STARTED")
    db.commit()
    return booking


def mark_returned(db: Session, provider: User, booking: Booking) -> Booking:
    """#310: the provider has the outfit back and at least three after photos are on record."""
    _provider_only(provider, booking)
    _must_be(booking, S.RENTAL_ACTIVE)
    if _count(booking, PhotoType.AFTER) < MIN_PHOTOS:
        raise ApiError(409, "PHOTOS_NEEDED", f"Upload at least {MIN_PHOTOS} return photos first.")
    booking.booking_status = S.RETURNED
    notification_service.booking_event(db, booking, "RETURN_RECEIVED")
    db.commit()
    return booking


def release_deposit(db: Session, provider: User, booking: Booking) -> Booking:
    """#454 "All good, release deposit": figure 5.6 "Before/After photos match, deposit refunded"."""
    _provider_only(provider, booking)
    _must_be(booking, S.RETURNED)
    gateway.refund(booking.booking_id, booking.payment.deposit_amount)
    booking.payment.deposit_status = DepositStatus.REFUNDED
    booking.booking_status = S.COMPLETED
    sync_listing(db, booking.listing)
    notification_service.booking_event(db, booking, "DEPOSIT_REFUNDED", amount=booking.payment.deposit_amount)
    notification_service.booking_event(db, booking, "REVIEW_ASK")
    db.commit()
    return booking
