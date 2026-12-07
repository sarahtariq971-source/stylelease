"""Listing photos (FR-012, #277, #278): 3 to 8 per listing, JPG or PNG, 8 MB each, checked by
real content (app/storage/photos.py). The lowest image_no is the cover photo."""
from datetime import datetime

from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import ClothingListing, ListingImage
from app.models.enums import ListingStatus
from app.services.listing_service import LIVE, MAX_PHOTOS, MIN_PHOTOS
from app.storage import photos

KIND = "listing"


def add(db: Session, listing: ClothingListing, data: bytes) -> None:
    if listing.listing_status == ListingStatus.REMOVED:
        raise ApiError(409, "LISTING_REMOVED", "This listing was removed. Restore it before editing.")
    if len(listing.images) >= MAX_PHOTOS:
        raise ApiError(409, "TOO_MANY_PHOTOS", f"A listing can have up to {MAX_PHOTOS} photos.")
    name = photos.save_photo(KIND, data, photos.LISTING_RULE)
    next_no = max((i.image_no for i in listing.images), default=0) + 1
    listing.images.append(ListingImage(image_no=next_no, image_path=name, upload_date=datetime.now()))
    db.commit()


def delete(db: Session, listing: ClothingListing, image_no: int) -> None:
    image = next((i for i in listing.images if i.image_no == image_no), None)
    if image is None:
        raise ApiError(404, "NOT_FOUND", "Photo not found.")
    if listing.listing_status in LIVE and len(listing.images) <= MIN_PHOTOS:
        raise ApiError(409, "TOO_FEW_PHOTOS", f"A live listing needs at least {MIN_PHOTOS} photos. Add one first.")
    name = image.image_path
    listing.images.remove(image)
    db.commit()
    photos.delete_photo(KIND, name)


def file_for(db: Session, listing_id: int, image_no: int, key: str):
    """D2: served only through the API. The random file name in the link acts as its key, so a
    link cannot be guessed from the listing and photo numbers."""
    image = db.get(ListingImage, (listing_id, image_no))
    path = photos.photo_path(KIND, image.image_path) if image and image.image_path.split(".")[0] == key else None
    if path is None:
        raise ApiError(404, "NOT_FOUND", "Photo not found.")
    return path
