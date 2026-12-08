"""/api/admin/reviews: ratings and reviews for administrators (proposal Module 9). Administrators only."""
from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.api.deps import current_admin
from app.db.session import get_db
from app.models import User
from app.schemas.admin_review import AdminReviewPage
from app.schemas.rules import ReasonIn
from app.services import admin_review_service as svc

router = APIRouter(prefix="/admin/reviews", tags=["admin"])


@router.get("", response_model=AdminReviewPage)
def list_reviews(rating: int | None = Query(None, ge=1, le=5), page: int = Query(1, ge=1),
                 admin: User = Depends(current_admin), db: Session = Depends(get_db)) -> AdminReviewPage:
    return svc.search(db, rating, page)


@router.post("/{review_id}/remove", status_code=204)
def remove_review(review_id: int, data: ReasonIn, admin: User = Depends(current_admin),
                  db: Session = Depends(get_db)) -> Response:
    svc.remove(db, review_id, data.reason)
    return Response(status_code=204)
