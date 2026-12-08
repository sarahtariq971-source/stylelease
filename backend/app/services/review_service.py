"""Reviews and ratings (FR-052 to FR-055, UC-08 steps 3 to 6, figure 5.5.9 submitReview(rating,
comment) → checkRentalStatus() → <<Rental Not Completed>> / saveReview() → <<Review Submitted>>,
figure 5.6 Completed → Review Submitted). One review per booking, one optional photo (D15). The
outfit's rating is the average of its reviews; the provider's is the average over all reviews of
their outfits (FR-055, one rating per review, DECISIONS 7 Dec 2026)."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import utcnow
from app.models import Booking, ClothingListing, Review, User
from app.models.enums import BookingStatus
from app.schemas.review import ReviewOut
from app.services import notification_service
from app.services.availability_service import short_name
from app.storage import photos

KIND = "review"


def submit(db: Session, customer: User, booking: Booking, rating: int, comment: str, photo: bytes | None) -> Review:
    if booking.customer_id != customer.user_id:
        raise ApiError(403, "NOT_YOUR_BOOKING", "Only the customer who rented this outfit can review it.")
    if booking.review is not None or booking.booking_status == BookingStatus.REVIEW_SUBMITTED:
        raise ApiError(409, "ALREADY_REVIEWED", "You have already reviewed this rental.")
    if booking.booking_status != BookingStatus.COMPLETED:
        # figure 5.5.9 <<Rental Not Completed>>, #246, toast #417
        raise ApiError(409, "RENTAL_NOT_COMPLETED", "You can review once the rental is completed.")
    name = photos.save_photo(KIND, photo, photos.LISTING_RULE) if photo else None
    review = Review(rating=rating, comment=comment, review_image=name, review_date=utcnow())
    booking.review = review
    booking.booking_status = BookingStatus.REVIEW_SUBMITTED
    notification_service.add(db, booking.listing.provider_id, "REVIEW_NEW",
                             f"{short_name(customer.name)} rated {booking.listing.name} {rating} out of 5.", booking.booking_id)
    db.commit()
    return review


def photo_url(review: Review) -> str | None:
    # The random file name is the key in the link, as for outfit photos (D2); reviews are public.
    return f"/api/reviews/{review.review_id}/photo?k={review.review_image.split('.')[0]}" if review.review_image else None


def photo_file(db: Session, review_id: int, key: str):
    review = db.get(Review, review_id)
    path = photos.photo_path(KIND, review.review_image) if review and review.review_image and \
        review.review_image.split(".")[0] == key else None
    if path is None:
        raise ApiError(404, "NOT_FOUND", "Photo not found.")
    return path


def to_out(r: Review) -> ReviewOut:
    b = r.booking
    return ReviewOut(review_id=r.review_id, rating=r.rating, comment=r.comment, date=r.review_date,
                     reviewer=short_name(b.customer.name), days=(b.end_date - b.start_date).days,
                     outfit=b.listing.name, listing_id=b.listing_id, photo_url=photo_url(r))


def for_listing(db: Session, listing_id: int) -> list[ReviewOut]:
    rows = db.scalars(select(Review).join(Booking).where(Booking.listing_id == listing_id).order_by(Review.review_id.desc()))
    return [to_out(r) for r in rows]


def for_provider(db: Session, provider_id: int) -> list[ReviewOut]:
    rows = db.scalars(select(Review).join(Booking).join(ClothingListing, ClothingListing.listing_id == Booking.listing_id)
                      .where(ClothingListing.provider_id == provider_id).order_by(Review.review_id.desc()))
    return [to_out(r) for r in rows]
