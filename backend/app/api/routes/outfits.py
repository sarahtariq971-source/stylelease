"""/api/outfits: browsing and outfit detail for customers and guests (F9, FR-024, UC-03). No login
is needed (#108, #128): these routes only read Active listings of Active providers."""
from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.listing import OCCASIONS
from app.schemas.outfit import OutfitCard, OutfitDetail, OutfitPage
from app.services import browse_service

router = APIRouter(prefix="/outfits", tags=["outfits"])


@router.get("", response_model=OutfitPage)
def browse(search: str | None = Query(default=None, max_length=100),
           occasion: Literal[OCCASIONS] | None = None, page: int = Query(default=1, ge=1, le=1000),
           db: Session = Depends(get_db)) -> OutfitPage:
    return browse_service.search(db, search, occasion, page)


@router.get("/popular", response_model=list[OutfitCard])
def popular(db: Session = Depends(get_db)) -> list[OutfitCard]:
    return browse_service.popular(db)


@router.get("/{listing_id}", response_model=OutfitDetail)
def outfit(listing_id: int, db: Session = Depends(get_db)) -> OutfitDetail:
    return browse_service.detail(db, browse_service.get_visible(db, listing_id))


@router.get("/{listing_id}/similar", response_model=list[OutfitCard])
def similar(listing_id: int, db: Session = Depends(get_db)) -> list[OutfitCard]:
    return browse_service.similar(db, browse_service.get_visible(db, listing_id))
