"""What a booking looks like to its customer and its provider (#177 to #228, #307 to #318): the
amounts, the people and the tabs of My rentals (F12) and Requests and rentals (#307)."""
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Booking, ClothingListing, User
from app.models.enums import BookingStatus as S
from app.models.enums import HandoverOption
from app.schemas.booking import (Amounts, BookingCustomer, BookingListing, BookingListOut, BookingOut, DamageOut,
                                 PaymentOut, PhotoOut)
from app.services.availability_service import short_name
from app.services.booking_service import rent_for
from app.services import review_service
from app.services.listing_service import image_url

# Figure 5.6: from Confirmed on, the booking is paid and both addresses may be shared.
PAID = (S.CONFIRMED, S.RENTAL_ACTIVE, S.RETURNED, S.DAMAGE_REPORTED, S.DISPUTE_UNDER_REVIEW,
        S.DISPUTE_RESOLVED, S.COMPLETED, S.REVIEW_SUBMITTED)
DONE = (S.COMPLETED, S.REVIEW_SUBMITTED)

PROVIDER_TABS = {"new": (S.PENDING_APPROVAL,), "handover": (S.ACCEPTED, S.PAYMENT_PENDING, S.CONFIRMED),
                 "out": (S.RENTAL_ACTIVE,), "returns": (S.RETURNED, S.DAMAGE_REPORTED, S.DISPUTE_UNDER_REVIEW)}
CUSTOMER_TABS = {"active": (S.CONFIRMED, S.RENTAL_ACTIVE, S.RETURNED, S.DAMAGE_REPORTED, S.DISPUTE_UNDER_REVIEW,
                            S.DISPUTE_RESOLVED),
                 "requests": (S.PENDING_APPROVAL, S.ACCEPTED, S.PAYMENT_PENDING),
                 "history": DONE, "cancelled": (S.CANCELLED, S.REJECTED)}


def amounts(listing: ClothingListing, booking: Booking) -> Amounts:
    days = (booking.end_date - booking.start_date).days
    rent = rent_for(listing.rental_price or 0, days)
    fee = (listing.delivery_fee or 0) if booking.handover_option == HandoverOption.DELIVERY else 0
    deposit = listing.security_deposit or 0
    return Amounts(rent=rent, delivery_fee=fee, deposit=deposit, total=rent + fee + deposit)


def _payment(booking: Booking) -> PaymentOut | None:
    p = booking.payment
    return PaymentOut(method=p.payment_method, date=p.payment_date, rental_amount=p.rental_amount,
                      deposit_amount=p.deposit_amount, deposit_status=p.deposit_status) if p else None


def _damage(booking: Booking) -> DamageOut | None:
    # The latest report: the open one while a dispute runs, else the resolved one for #216.
    d = booking.damage_reports[-1] if booking.damage_reports else None
    return DamageOut(damage_id=d.damage_id, reported_by_provider=d.reported_by == booking.listing.provider_id,
                     description=d.description, claim_amount=d.claim_amount, response=d.response, status=d.status,
                     resolution=d.resolution, provider_amount=d.provider_amount) if d else None


def to_out(db: Session, booking: Booking) -> BookingOut:
    listing, customer = booking.listing, booking.customer
    provider = db.get(User, listing.provider_id)
    cover = listing.images[0] if listing.images else None
    done = db.scalar(select(func.count()).select_from(Booking)
                     .where(Booking.customer_id == customer.user_id, Booking.booking_status.in_(DONE)))
    paid = booking.booking_status in PAID
    return BookingOut(
        booking_id=booking.booking_id, status=booking.booking_status,
        listing=BookingListing(listing_id=listing.listing_id, name=listing.name, size=listing.size,
                               cover_url=image_url(listing, cover) if cover else None, provider_id=provider.user_id,
                               provider_name=provider.boutique_name or provider.name, provider_city=provider.city),
        customer=BookingCustomer(user_id=customer.user_id, short_name=short_name(customer.name), city=customer.city,
                                 completed_rentals=done),
        start_date=booking.start_date, end_date=booking.end_date, days=(booking.end_date - booking.start_date).days,
        handover_option=booking.handover_option, amounts=amounts(listing, booking),
        customer_note=booking.customer_note, reject_reason=booking.reject_reason, cancel_reason=booking.cancel_reason,
        delivery_address=customer.location if booking.handover_option == HandoverOption.DELIVERY else None,
        pickup_address=provider.pickup_address if paid and booking.handover_option == HandoverOption.PICKUP else None,
        contact_phone=None, payment=_payment(booking), damage=_damage(booking),
        photos=[PhotoOut(photo_no=p.photo_no, type=p.photo_type, upload_date=p.upload_date) for p in booking.photos],
        review=review_service.to_out(booking.review) if booking.review else None,
    )


def for_viewer(db: Session, viewer: User, booking: Booking) -> BookingOut:
    out = to_out(db, booking)
    paid = booking.booking_status in PAID
    # The provider gets the customer's address only after payment (SRDS 4.2 item 9).
    if viewer.user_id != booking.customer_id and not paid:
        out.delivery_address = None
    if paid and booking.booking_status not in DONE:
        other = booking.customer if viewer.user_id != booking.customer_id else db.get(User, booking.listing.provider_id)
        out.contact_phone = other.phone
    return out


def _listing(db: Session, viewer: User, query, tabs: dict, tab: str) -> BookingListOut:
    rows = db.execute(query.with_only_columns(Booking.booking_status, func.count()).group_by(Booking.booking_status)).all()
    per_status = dict(rows)
    counts = {name: sum(per_status.get(s, 0) for s in statuses) for name, statuses in tabs.items()}
    items = db.scalars(query.where(Booking.booking_status.in_(tabs[tab])).order_by(Booking.start_date, Booking.booking_id))
    return BookingListOut(items=[for_viewer(db, viewer, b) for b in items], counts=counts)


def provider_list(db: Session, provider: User, tab: str) -> BookingListOut:
    query = select(Booking).join(ClothingListing).where(ClothingListing.provider_id == provider.user_id)
    return _listing(db, provider, query, PROVIDER_TABS, tab)


def customer_list(db: Session, customer: User, tab: str) -> BookingListOut:
    return _listing(db, customer, select(Booking).where(Booking.customer_id == customer.user_id), CUSTOMER_TABS, tab)
