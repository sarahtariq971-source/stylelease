"""/api/admin/listings: listing moderation for administrators (F20, FR-063, UC-09, figure 5.6 Flagged
→ Active or Removed). Administrators only."""
from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import current_admin
from app.db.session import get_db
from app.models import User
from app.models.enums import ListingStatus
from app.schemas.moderation import AdminListingDetail, AdminListingPage, ListingCounts, NoteIn
from app.services import moderation_service as svc

router = APIRouter(prefix="/admin/listings", tags=["admin"])


@router.get("", response_model=AdminListingPage)
def list_listings(tab: Literal["reported", "all", "removed"] = "reported", q: str | None = Query(None, max_length=100),
                  status: ListingStatus | None = None, page: int = Query(1, ge=1),
                  admin: User = Depends(current_admin), db: Session = Depends(get_db)) -> AdminListingPage:
    return svc.search(db, tab, q, status, page)


@router.get("/counts", response_model=ListingCounts)
def listing_counts(admin: User = Depends(current_admin), db: Session = Depends(get_db)) -> ListingCounts:
    return svc.counts(db)


@router.get("/{listing_id}", response_model=AdminListingDetail)
def get_listing(listing_id: int, admin: User = Depends(current_admin),
                db: Session = Depends(get_db)) -> AdminListingDetail:
    return svc.detail(db, svc.get(db, listing_id))


@router.post("/{listing_id}/dismiss", response_model=AdminListingDetail)
def dismiss_report(listing_id: int, data: NoteIn, admin: User = Depends(current_admin),
                   db: Session = Depends(get_db)) -> AdminListingDetail:
    listing = svc.get(db, listing_id, lock=True)
    svc.dismiss(db, listing, data.note)
    return svc.detail(db, listing)


@router.post("/{listing_id}/ask-fix", response_model=AdminListingDetail)
def ask_fix(listing_id: int, data: NoteIn, admin: User = Depends(current_admin),
            db: Session = Depends(get_db)) -> AdminListingDetail:
    listing = svc.get(db, listing_id, lock=True)
    svc.ask_fix(db, listing, data.note)
    return svc.detail(db, listing)


@router.post("/{listing_id}/remove", response_model=AdminListingDetail)
def remove_listing(listing_id: int, data: NoteIn, admin: User = Depends(current_admin),
                   db: Session = Depends(get_db)) -> AdminListingDetail:
    listing = svc.get(db, listing_id, lock=True)
    svc.remove(db, listing, data.note)
    return svc.detail(db, listing)
