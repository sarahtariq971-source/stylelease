"""Reviews and ratings (FR-052 to FR-055, UC-08, figure 5.5.9): a customer reviews a completed
rental with an optional photo (D15); anyone can read an outfit's reviews, a provider's public profile
(#253 to #256) and review photos (reviews are public, #129)."""
from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.api.deps import current_customer
from app.db.session import get_db
from app.models import User
from app.schemas.booking import BookingOut
from app.schemas.outfit import ProviderProfile
from app.schemas.review import ReviewOut
from app.services import booking_service, booking_views, browse_service, review_service
from app.storage import photos

router = APIRouter(tags=["reviews"])


@router.post("/bookings/{booking_id}/review", response_model=BookingOut, status_code=201)
async def submit_review(booking_id: int, rating: int = Form(ge=1, le=5),
                        comment: str = Form(min_length=20, max_length=1000), photo: UploadFile | None = File(None),
                        user: User = Depends(current_customer), db: Session = Depends(get_db)) -> BookingOut:
    booking = booking_service.get_for(db, user, booking_id, lock=True)
    # Read one byte past the limit so an oversized file is refused without loading all of it.
    data = await photo.read(photos.LISTING_RULE.max_bytes + 1) if photo and photo.filename else None
    review_service.submit(db, user, booking, rating, comment.strip(), data)
    return booking_views.for_viewer(db, user, booking)


@router.get("/outfits/{listing_id}/reviews", response_model=list[ReviewOut])
def outfit_reviews(listing_id: int, db: Session = Depends(get_db)) -> list[ReviewOut]:
    browse_service.get_visible(db, listing_id)
    return review_service.for_listing(db, listing_id)


@router.get("/providers/{provider_id}", response_model=ProviderProfile)
def provider_profile(provider_id: int, db: Session = Depends(get_db)) -> ProviderProfile:
    return browse_service.provider_profile(db, provider_id)


@router.get("/reviews/{review_id}/photo")
def review_photo(review_id: int, k: str = Query(max_length=64), db: Session = Depends(get_db)) -> FileResponse:
    path = review_service.photo_file(db, review_id, k)
    return FileResponse(path, media_type=photos.media_type(path.name), headers={"Cache-Control": "private, max-age=86400"})
