"""/api/provider/dashboard: the clothing provider's overview (F17, FR-044, FR-048). Providers only."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import current_provider
from app.db.session import get_db
from app.models import User
from app.schemas.provider_dashboard import ProviderDashboard
from app.services import provider_dashboard_service

router = APIRouter(prefix="/provider/dashboard", tags=["provider"])


@router.get("", response_model=ProviderDashboard)
def dashboard(user: User = Depends(current_provider), db: Session = Depends(get_db)) -> ProviderDashboard:
    return provider_dashboard_service.overview(db, user)
