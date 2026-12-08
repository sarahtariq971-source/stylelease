"""Browse and outfit detail for customers and guests (F9, FR-024, UC-03, figure 5.5.4 without the
location steps). Only Active (or Booked, DECISIONS 7 Dec 2026) listings of Active providers are ever
shown (figure 5.6); drafts, flagged and removed listings and suspended providers' outfits stay hidden (D18)."""
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import Booking, ClothingListing, User
from app.models.enums import AccountStatus, BookingStatus, ListingStatus, Role
from app.schemas.listing import DateRange, ImageOut
from app.schemas.outfit import OutfitCard, OutfitDetail, OutfitPage, ProviderCard, ProviderProfile
from app.services import ratings, review_service
from app.services.listing_service import UPCOMING, image_url

PAGE_SIZE = 12
# A Booked outfit can still be requested for other dates (DECISIONS 7 Dec 2026).
SHOWN = (ListingStatus.ACTIVE, ListingStatus.BOOKED)
DONE = (BookingStatus.COMPLETED, BookingStatus.REVIEW_SUBMITTED)
# A rental counts as "rented" once it is paid for (figure 5.6, Confirmed onwards).
RENTED = (BookingStatus.CONFIRMED, BookingStatus.RENTAL_ACTIVE, BookingStatus.RETURNED,
          BookingStatus.DAMAGE_REPORTED, BookingStatus.DISPUTE_UNDER_REVIEW, BookingStatus.DISPUTE_RESOLVED,
          *DONE)


def _visible():
    return (select(ClothingListing).join(User, User.user_id == ClothingListing.provider_id)
            .where(ClothingListing.listing_status.in_(SHOWN),
                   User.account_status == AccountStatus.ACTIVE))


def _provider_name(user: User) -> str:
    return user.boutique_name or user.name


def _card(db: Session, listing: ClothingListing) -> OutfitCard:
    provider = db.get(User, listing.provider_id)
    cover = listing.images[0] if listing.images else None
    return OutfitCard(listing_id=listing.listing_id, name=listing.name, rental_price=listing.rental_price,
                      provider_name=_provider_name(provider), cover_url=image_url(listing, cover) if cover else None,
                      rating=ratings.listing_rating(db, listing.listing_id))


def search(db: Session, text: str | None, occasion: str | None, page: int) -> OutfitPage:
    """#103 to #106: newest first (no creation time is stored, so the id gives the order), 12 a page."""
    query = _visible()
    if text and text.strip():
        query = query.where(ClothingListing.name.contains(text.strip(), autoescape=True))
    if occasion:
        # occasion holds several values, comma-separated (D5); match one whole value.
        query = query.where(func.concat(",", ClothingListing.occasion, ",").contains(f",{occasion},", autoescape=True))
    total = db.scalar(select(func.count()).select_from(query.subquery()))
    pages = max(1, -(-total // PAGE_SIZE))
    rows = db.scalars(query.order_by(ClothingListing.listing_id.desc())
                      .offset((page - 1) * PAGE_SIZE).limit(PAGE_SIZE))
    return OutfitPage(items=[_card(db, r) for r in rows], total=total, page=page, pages=pages)


def popular(db: Session, limit: int = 4) -> list[OutfitCard]:
    """#98 "Most rented this month": rentals starting this month, then the newest outfits."""
    first = date.today().replace(day=1)
    rented = (select(Booking.listing_id, func.count().label("n"))
              .where(Booking.booking_status.in_(RENTED), Booking.start_date >= first)
              .group_by(Booking.listing_id).subquery())
    query = (_visible().outerjoin(rented, rented.c.listing_id == ClothingListing.listing_id)
             .order_by(func.coalesce(rented.c.n, 0).desc(), ClothingListing.listing_id.desc()).limit(limit))
    return [_card(db, r) for r in db.scalars(query)]


def get_visible(db: Session, listing_id: int) -> ClothingListing:
    listing = db.scalar(_visible().where(ClothingListing.listing_id == listing_id))
    if listing is None:
        # #131: removed, under review, a draft, or never existed all read the same to a customer.
        raise ApiError(404, "NOT_LISTED", "This outfit is no longer listed.")
    return listing


def provider_card(db: Session, provider: User) -> ProviderCard:
    done = db.scalar(select(func.count()).select_from(Booking).join(ClothingListing)
                     .where(ClothingListing.provider_id == provider.user_id, Booking.booking_status.in_(DONE)))
    photo = f"/api/users/{provider.user_id}/photo?v={provider.profile_photo.split('.')[0]}" if provider.profile_photo else None
    return ProviderCard(user_id=provider.user_id, name=_provider_name(provider), provider_type=provider.provider_type,
                        city=provider.city, photo_url=photo, completed_rentals=done,
                        rating=ratings.provider_rating(db, provider.user_id))


def detail(db: Session, listing: ClothingListing) -> OutfitDetail:
    provider = db.get(User, listing.provider_id)
    bookings = db.scalars(select(Booking).where(Booking.listing_id == listing.listing_id,
                                                Booking.booking_status.in_(UPCOMING),
                                                Booking.end_date >= date.today()))
    unavailable = [DateRange(start_date=b.start_date, end_date=b.end_date) for b in bookings]
    unavailable += [DateRange(start_date=s.start_date, end_date=s.end_date)
                    for s in listing.slots if not s.is_available and s.end_date >= date.today()]
    return OutfitDetail(
        listing_id=listing.listing_id, name=listing.name, description=listing.description,
        category=listing.category, size=listing.size, color=listing.color,
        occasions=listing.occasion.split(",") if listing.occasion else [],
        rental_price=listing.rental_price, security_deposit=listing.security_deposit,
        handover_options=listing.handover_options or [], delivery_fee=listing.delivery_fee,
        images=[ImageOut(image_no=i.image_no, url=image_url(listing, i)) for i in listing.images],
        provider=provider_card(db, provider),
        unavailable=sorted(unavailable, key=lambda r: r.start_date),
        rating=ratings.listing_rating(db, listing.listing_id),
        reportable=listing.listing_status == ListingStatus.ACTIVE,
    )


def similar(db: Session, listing: ClothingListing, limit: int = 4) -> list[OutfitCard]:
    """Decision 6 Dec 2026: other active outfits of the same category, newest first."""
    rows = db.scalars(_visible().where(ClothingListing.category == listing.category,
                                       ClothingListing.listing_id != listing.listing_id)
                      .order_by(ClothingListing.listing_id.desc()).limit(limit))
    return [_card(db, r) for r in rows]


def provider_profile(db: Session, provider_id: int) -> ProviderProfile:
    """#253 to #256: only Active providers have a public profile (D18); their live outfits, newest first."""
    provider = db.get(User, provider_id)
    if provider is None or provider.role != Role.CLOTHING_PROVIDER or provider.account_status != AccountStatus.ACTIVE:
        raise ApiError(404, "NOT_FOUND", "This provider is not on StyleLease.")
    rows = db.scalars(_visible().where(ClothingListing.provider_id == provider_id).order_by(ClothingListing.listing_id.desc()))
    return ProviderProfile(provider=provider_card(db, provider), about=provider.about,
                           handover_options=provider.handover_options or [], outfits=[_card(db, r) for r in rows],
                           reviews=review_service.for_provider(db, provider_id))
