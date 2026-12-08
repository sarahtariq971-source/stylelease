"""Administrators manage ratings and reviews (proposal Module 9 "Manage ratings and reviews"; no FR and
no board, DECISIONS 8 Dec 2026): every review newest first, filtered by rating, and removal of an
inappropriate one. Removing deletes the review row and its photo; the customer is told. Ratings are
always averaged from the remaining reviews (ratings service), so they update by themselves."""
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import Booking, Review, User
from app.schemas.admin_review import AdminReviewPage, AdminReviewRow
from app.services import notification_service
from app.services.availability_service import short_name
from app.services.review_service import KIND, photo_url
from app.storage import photos

PAGE_SIZE = 10


def _row(db: Session, r: Review) -> AdminReviewRow:
    b: Booking = r.booking
    provider = db.get(User, b.listing.provider_id)
    return AdminReviewRow(review_id=r.review_id, booking_id=b.booking_id, outfit=b.listing.name,
                          provider_name=provider.boutique_name or short_name(provider.name),
                          customer_name=short_name(b.customer.name), rating=r.rating, comment=r.comment,
                          photo_url=photo_url(r), review_date=r.review_date)


def search(db: Session, rating: int | None, page: int) -> AdminReviewPage:
    query = select(Review)
    if rating:
        query = query.where(Review.rating == rating)
    total = db.scalar(select(func.count()).select_from(query.subquery()))
    rows = db.scalars(query.order_by(Review.review_date.desc()).offset((page - 1) * PAGE_SIZE).limit(PAGE_SIZE))
    return AdminReviewPage(items=[_row(db, r) for r in rows], total=total, page=page,
                           pages=max(1, -(-total // PAGE_SIZE)))


def remove(db: Session, review_id: int, reason: str) -> None:
    review = db.scalar(select(Review).where(Review.review_id == review_id).with_for_update())
    if review is None:
        raise ApiError(404, "NOT_FOUND", "This review does not exist.")
    booking = review.booking
    image = review.review_image
    notification_service.add(db, booking.customer_id, "REVIEW_REMOVED",
                             f"Your review of {booking.listing.name} was removed by the admin team. Reason: {reason}",
                             booking.booking_id)
    db.delete(review)
    db.commit()
    photos.delete_photo(KIND, image)
