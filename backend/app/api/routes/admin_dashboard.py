"""/api/admin/dashboard: platform overview for administrators (F18, FR-061, FR-062, UC-09)."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import current_admin
from app.core.errors import ApiError
from app.db.session import get_db
from app.models import User
from app.schemas.dashboard import Dashboard
from app.services import dashboard_service

router = APIRouter(prefix="/admin/dashboard", tags=["admin"])


@router.get("", response_model=Dashboard)
def dashboard(days: int = 30, admin: User = Depends(current_admin), db: Session = Depends(get_db)) -> Dashboard:
    # The period selector offers the last 7, 30 or 90 days (#319).
    if days not in (7, 30, 90):
        raise ApiError(422, "VALIDATION_ERROR", "Please fix the 1 highlighted field.",
                       fields={"days": "Choose 7, 30 or 90 days"})
    return dashboard_service.overview(db, days)
