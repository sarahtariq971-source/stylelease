"""Condition photos (FR-049, figure 5.7 "upload before photos" / "upload after photos"): JPG or PNG,
8 MB each, checked by real content, up to 8 of each type. Only the booking's customer and provider
upload them; they and administrators reviewing a dispute may view them (SRDS 4.2 items 8, 15)."""
from datetime import datetime

from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import Booking, ConditionPhoto, User
from app.models.enums import BookingStatus as S
from app.models.enums import PhotoType, Role
from app.storage import photos

KIND = "condition"
MAX_PER_TYPE = 8
# BEFORE at handover; AFTER from the return on, and while a damage report is open, as evidence (D12).
WHEN = {PhotoType.BEFORE: (S.CONFIRMED,),
        PhotoType.AFTER: (S.RENTAL_ACTIVE, S.RETURNED, S.DAMAGE_REPORTED, S.DISPUTE_UNDER_REVIEW)}
STAGE = {PhotoType.BEFORE: "Handover photos can only be added before the outfit is handed over.",
         PhotoType.AFTER: "Return photos can only be added once the rental is active."}


def add(db: Session, booking: Booking, kind: PhotoType, data: bytes) -> ConditionPhoto:
    if booking.booking_status not in WHEN[kind]:
        raise ApiError(409, "WRONG_STATUS", STAGE[kind])
    if sum(1 for p in booking.photos if p.photo_type == kind) >= MAX_PER_TYPE:
        raise ApiError(409, "TOO_MANY_PHOTOS", f"Up to {MAX_PER_TYPE} photos of each kind.")
    name = photos.save_photo(KIND, data, photos.LISTING_RULE)
    photo = ConditionPhoto(photo_no=max((p.photo_no for p in booking.photos), default=0) + 1, image_path=name,
                           photo_type=kind, upload_date=datetime.now())
    booking.photos.append(photo)
    db.commit()
    return photo


def file_for(viewer: User, booking: Booking, photo_no: int):
    parties = (booking.customer_id, booking.listing.provider_id)
    if viewer.user_id not in parties and viewer.role != Role.ADMINISTRATOR:
        raise ApiError(403, "NOT_YOUR_BOOKING", "This booking belongs to someone else.")
    photo = next((p for p in booking.photos if p.photo_no == photo_no), None)
    path = photos.photo_path(KIND, photo.image_path) if photo else None
    if path is None:
        raise ApiError(404, "NOT_FOUND", "Photo not found.")
    return path
