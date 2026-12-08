"""Ratings (FR-055, DECISIONS 7 Dec 2026): the outfit's rating is the average of its reviews and the
provider's is the average over all reviews of their outfits. Kept apart from review_service so the
listing and browse services can use it without import cycles."""
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Booking, ClothingListing, Review
from app.schemas.review import Rating


def _rating(row) -> Rating:
    avg, count = row
    return Rating(average=round(float(avg), 1) if avg is not None else None, count=count)


def _stats():
    return select(func.avg(Review.rating), func.count(Review.review_id)).join(Booking, Booking.booking_id == Review.booking_id)


def listing_rating(db: Session, listing_id: int) -> Rating:
    return _rating(db.execute(_stats().where(Booking.listing_id == listing_id)).one())


def provider_rating(db: Session, provider_id: int) -> Rating:
    return _rating(db.execute(_stats().join(ClothingListing, ClothingListing.listing_id == Booking.listing_id)
                              .where(ClothingListing.provider_id == provider_id)).one())
