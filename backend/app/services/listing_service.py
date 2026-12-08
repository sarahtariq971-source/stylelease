"""Clothing listings: add, edit, publish, remove and restore (FR-011 to FR-018, UC-02, figure 5.5.3).

Status changes follow figure 5.6 (provider branch): Draft → Active, Active/Draft/Flagged →
Removed, and the #271 undo back to the status before removal. Booked and Flagged are set by
bookings (F10) and moderation (F20), not here.
"""
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import Booking, ClothingListing, ListingImage, User
from app.models.enums import BookingStatus, HandoverOption, ListingStatus
from app.schemas.listing import DateRange, ImageOut, ListingIn, ListingOut
from app.services import ratings

MIN_PHOTOS, MAX_PHOTOS = 3, 8
LIVE = (ListingStatus.ACTIVE, ListingStatus.BOOKED, ListingStatus.FLAGGED)
# F7: a listing cannot be removed while one of these bookings exists.
ACTIVE_BOOKING = (BookingStatus.ACCEPTED, BookingStatus.PAYMENT_PENDING, BookingStatus.CONFIRMED,
                  BookingStatus.RENTAL_ACTIVE)
UPCOMING = (BookingStatus.PENDING_APPROVAL, *ACTIVE_BOOKING)
# DECISIONS 7 Dec 2026 (price lock): money fields stay fixed while a request is open and unpaid.
UNPAID = (BookingStatus.PENDING_APPROVAL, BookingStatus.ACCEPTED, BookingStatus.PAYMENT_PENDING)
MONEY = ("rental_price", "security_deposit", "delivery_fee")


def get_own(db: Session, provider: User, listing_id: int, lock: bool = False) -> ClothingListing:
    """FR-018: providers only ever see and change their own listings."""
    query = select(ClothingListing).where(ClothingListing.listing_id == listing_id)
    listing = db.scalar(query.with_for_update() if lock else query)
    if listing is None:
        raise ApiError(404, "NOT_FOUND", "Listing not found.")
    if listing.provider_id != provider.user_id:
        raise ApiError(403, "NOT_OWNER", "You can only manage outfits you listed.")
    return listing


def missing_fields(listing: ClothingListing) -> list[str]:
    """Figure 5.5.3 validateInput(): everything a customer needs before the listing goes live."""
    missing = ["photos"] if len(listing.images) < MIN_PHOTOS else []
    for field, value in (("name", listing.name), ("category", listing.category), ("size", listing.size),
                         ("color", listing.color), ("occasions", listing.occasion),
                         ("description", listing.description), ("rentalPrice", listing.rental_price),
                         ("securityDeposit", listing.security_deposit),
                         ("handoverOptions", listing.handover_options)):
        if value in (None, "", []):
            missing.append(field)
    if HandoverOption.DELIVERY in (listing.handover_options or []) and listing.delivery_fee is None:
        missing.append("deliveryFee")
    return missing


def _apply(listing: ClothingListing, data: ListingIn) -> None:
    for field, value in data.model_dump(exclude_unset=True).items():
        if field == "occasions":
            listing.occasion = ",".join(value) if value else None
        else:
            setattr(listing, field, value)


def image_url(listing: ClothingListing, image: ListingImage) -> str:
    # The random file name is the key that lets anyone with the link load the photo (D2).
    return f"/api/listings/{listing.listing_id}/images/{image.image_no}?k={image.image_path.split('.')[0]}"


def _bookings(db: Session, listing_id: int, statuses: tuple) -> list[Booking]:
    return list(db.scalars(select(Booking).where(
        Booking.listing_id == listing_id, Booking.booking_status.in_(statuses)).order_by(Booking.start_date)))


def to_out(db: Session, listing: ClothingListing) -> ListingOut:
    upcoming = [b for b in _bookings(db, listing.listing_id, UPCOMING) if b.end_date >= date.today()]
    images = [ImageOut(image_no=i.image_no, url=image_url(listing, i)) for i in listing.images]
    return ListingOut(
        listing_id=listing.listing_id, status=listing.listing_status, name=listing.name,
        description=listing.description, category=listing.category, size=listing.size, color=listing.color,
        occasions=listing.occasion.split(",") if listing.occasion else [],
        rental_price=listing.rental_price, security_deposit=listing.security_deposit,
        handover_options=listing.handover_options or [], delivery_fee=listing.delivery_fee,
        images=images, missing=missing_fields(listing),
        next_booking=DateRange(start_date=upcoming[0].start_date, end_date=upcoming[0].end_date) if upcoming else None,
        has_active_booking=any(b.booking_status in ACTIVE_BOOKING for b in upcoming),
        rating=ratings.listing_rating(db, listing.listing_id),
    )


def _refuse_if_incomplete(db: Session, listing: ClothingListing, message: str) -> None:
    missing = missing_fields(listing)
    if missing:
        db.rollback()
        raise ApiError(422, "MISSING_INFORMATION", message, fields={m: "Required" for m in missing})


def create(db: Session, provider: User, data: ListingIn) -> ClothingListing:
    """FR-011: a new listing always starts as a draft owned by the caller."""
    listing = ClothingListing(provider_id=provider.user_id, listing_status=ListingStatus.DRAFT)
    _apply(listing, data)
    db.add(listing)
    db.commit()
    return listing


def update(db: Session, listing: ClothingListing, data: ListingIn) -> ClothingListing:
    """FR-016: a live listing must stay complete; changes apply to new requests only (#287)."""
    if listing.listing_status == ListingStatus.REMOVED:
        raise ApiError(409, "LISTING_REMOVED", "This listing was removed. Restore it before editing.")
    changes = data.model_dump(exclude_unset=True)
    money_changed = any(f in changes and changes[f] != getattr(listing, f) for f in MONEY)
    if money_changed and _bookings(db, listing.listing_id, UNPAID):
        raise ApiError(409, "PRICE_LOCKED", "This outfit has open requests. Answer them, or wait until they are paid, "
                       "before changing the price, deposit or delivery fee.")
    _apply(listing, data)
    if listing.listing_status in LIVE:
        _refuse_if_incomplete(db, listing, "A live listing needs every detail. Fill in the highlighted fields.")
    db.commit()
    return listing


def publish(db: Session, listing: ClothingListing) -> ClothingListing:
    """Figure 5.6: Listing Draft → Active Listing, only when nothing is missing (#284)."""
    if listing.listing_status != ListingStatus.DRAFT:
        raise ApiError(409, "NOT_A_DRAFT", "Only a draft can be published.")
    _refuse_if_incomplete(db, listing, "Fix the missing details before publishing.")
    listing.listing_status = ListingStatus.ACTIVE
    db.commit()
    return listing


def remove(db: Session, listing: ClothingListing) -> ListingStatus:
    """FR-017, figure 5.6 "Provider removes": past bookings and reviews stay (#452). Returns the
    previous status so the screen can offer undo (#271)."""
    if listing.listing_status == ListingStatus.REMOVED:
        raise ApiError(409, "LISTING_REMOVED", "This listing is already removed.")
    if listing.listing_status == ListingStatus.BOOKED or _bookings(db, listing.listing_id, ACTIVE_BOOKING):
        raise ApiError(409, "ACTIVE_BOOKING", "This outfit has an active booking.")
    previous = listing.listing_status
    listing.listing_status = ListingStatus.REMOVED
    db.commit()
    return previous


def restore(db: Session, listing: ClothingListing, status: ListingStatus) -> ClothingListing:
    if listing.listing_status != ListingStatus.REMOVED:
        raise ApiError(409, "NOT_REMOVED", "This listing is not removed.")
    if status == ListingStatus.ACTIVE:
        _refuse_if_incomplete(db, listing, "This listing is missing details, so it can only come back as a draft.")
    listing.listing_status = status
    db.commit()
    return listing


def list_own(db: Session, provider: User, tab: str, search: str | None) -> tuple[list[ClothingListing], dict]:
    """#267 to #271: the provider's own listings, newest first, with a count per tab."""
    tabs = {"all": [ListingStatus.DRAFT, *LIVE], "active": [ListingStatus.ACTIVE, ListingStatus.BOOKED],
            "drafts": [ListingStatus.DRAFT], "flagged": [ListingStatus.FLAGGED], "removed": [ListingStatus.REMOVED]}
    if tab not in tabs:
        raise ApiError(422, "VALIDATION_ERROR", "Unknown tab.", fields={"status": "Unknown tab"})
    own = ClothingListing.provider_id == provider.user_id
    rows = db.execute(select(ClothingListing.listing_status, func.count()).where(own)
                      .group_by(ClothingListing.listing_status)).all()
    per_status = {status: count for status, count in rows}
    counts = {name: sum(per_status.get(s, 0) for s in statuses) for name, statuses in tabs.items()}
    query = select(ClothingListing).where(own, ClothingListing.listing_status.in_(tabs[tab]))
    if search and search.strip():
        query = query.where(ClothingListing.name.contains(search.strip(), autoescape=True))
    return list(db.scalars(query.order_by(ClothingListing.listing_id.desc()))), counts
