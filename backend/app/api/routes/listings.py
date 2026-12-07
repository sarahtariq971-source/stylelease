"""/api/listings and /api/provider/listings: a provider's own clothing listings, their photos and
availability (FR-011 to FR-018, UC-02, figure 5.5.3). Every route except the photo file checks
that the caller is a clothing provider and owns the listing (FR-018)."""
from fastapi import APIRouter, Depends, File, Query, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.api.deps import current_provider
from app.db.session import get_db
from app.models import User
from app.schemas.listing import (AvailabilityIn, AvailabilityOut, ListingCounts, ListingIn, ListingOut,
                                 ProviderListingsOut, RestoreIn)
from app.services import availability_service, listing_image_service, listing_service
from app.storage import photos

router = APIRouter(tags=["listings"])


@router.post("/listings", response_model=ListingOut, status_code=201)
def create_listing(data: ListingIn, user: User = Depends(current_provider),
                   db: Session = Depends(get_db)) -> ListingOut:
    return listing_service.to_out(db, listing_service.create(db, user, data))


@router.get("/provider/listings", response_model=ProviderListingsOut)
def my_listings(status: str = "all", search: str | None = Query(default=None, max_length=100),
                user: User = Depends(current_provider), db: Session = Depends(get_db)) -> ProviderListingsOut:
    items, counts = listing_service.list_own(db, user, status, search)
    return ProviderListingsOut(items=[listing_service.to_out(db, i) for i in items], counts=ListingCounts(**counts))


@router.get("/listings/{listing_id}", response_model=ListingOut)
def get_listing(listing_id: int, user: User = Depends(current_provider), db: Session = Depends(get_db)) -> ListingOut:
    return listing_service.to_out(db, listing_service.get_own(db, user, listing_id))


@router.patch("/listings/{listing_id}", response_model=ListingOut)
def update_listing(listing_id: int, data: ListingIn, user: User = Depends(current_provider),
                   db: Session = Depends(get_db)) -> ListingOut:
    listing = listing_service.get_own(db, user, listing_id)
    return listing_service.to_out(db, listing_service.update(db, listing, data))


@router.post("/listings/{listing_id}/publish", response_model=ListingOut)
def publish_listing(listing_id: int, user: User = Depends(current_provider),
                    db: Session = Depends(get_db)) -> ListingOut:
    listing = listing_service.get_own(db, user, listing_id)
    return listing_service.to_out(db, listing_service.publish(db, listing))


@router.delete("/listings/{listing_id}")
def remove_listing(listing_id: int, user: User = Depends(current_provider),
                   db: Session = Depends(get_db)) -> dict[str, str]:
    listing = listing_service.get_own(db, user, listing_id, lock=True)
    return {"previousStatus": listing_service.remove(db, listing)}


@router.post("/listings/{listing_id}/restore", response_model=ListingOut)
def restore_listing(listing_id: int, data: RestoreIn, user: User = Depends(current_provider),
                    db: Session = Depends(get_db)) -> ListingOut:
    listing = listing_service.get_own(db, user, listing_id)
    return listing_service.to_out(db, listing_service.restore(db, listing, data.status))


@router.post("/listings/{listing_id}/images", response_model=ListingOut, status_code=201)
async def add_image(listing_id: int, photo: UploadFile = File(...), user: User = Depends(current_provider),
                    db: Session = Depends(get_db)) -> ListingOut:
    listing = listing_service.get_own(db, user, listing_id)
    # Read one byte past the limit so an oversized file is refused without loading all of it.
    listing_image_service.add(db, listing, await photo.read(photos.LISTING_RULE.max_bytes + 1))
    return listing_service.to_out(db, listing)


@router.delete("/listings/{listing_id}/images/{image_no}", response_model=ListingOut)
def delete_image(listing_id: int, image_no: int, user: User = Depends(current_provider),
                 db: Session = Depends(get_db)) -> ListingOut:
    listing = listing_service.get_own(db, user, listing_id)
    listing_image_service.delete(db, listing, image_no)
    return listing_service.to_out(db, listing)


@router.get("/listings/{listing_id}/images/{image_no}")
def image_file(listing_id: int, image_no: int, k: str = Query(max_length=64),
               db: Session = Depends(get_db)) -> FileResponse:
    path = listing_image_service.file_for(db, listing_id, image_no, k)
    return FileResponse(path, media_type=photos.media_type(path.name),
                        headers={"Cache-Control": "private, max-age=86400"})


@router.get("/listings/{listing_id}/availability", response_model=AvailabilityOut)
def get_availability(listing_id: int, user: User = Depends(current_provider),
                     db: Session = Depends(get_db)) -> AvailabilityOut:
    return availability_service.get(db, listing_service.get_own(db, user, listing_id))


@router.put("/listings/{listing_id}/availability", response_model=AvailabilityOut)
def save_availability(listing_id: int, data: AvailabilityIn, user: User = Depends(current_provider),
                      db: Session = Depends(get_db)) -> AvailabilityOut:
    listing = listing_service.get_own(db, user, listing_id, lock=True)
    return availability_service.save(db, listing, data)
