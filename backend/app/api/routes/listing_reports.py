"""/api/listings/{id}/reports: a customer reports an outfit (#448, FR-063, D13). Customers only."""
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.api.deps import current_customer
from app.db.session import get_db
from app.models import User
from app.schemas.moderation import ReportIn
from app.services import moderation_service

router = APIRouter(tags=["reports"])


@router.post("/listings/{listing_id}/reports", status_code=204)
def report_listing(listing_id: int, data: ReportIn, customer: User = Depends(current_customer),
                   db: Session = Depends(get_db)) -> Response:
    moderation_service.report(db, customer, listing_id, data.reason)
    return Response(status_code=204)
