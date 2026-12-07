"""/api/admin/disputes: damage reports for administrators (FR-051, FR-064, UC-09, figure 5.5.10
viewReportedIssues → fetchReports → resolveDispute → updateRecords). Administrators only."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import current_admin
from app.db.session import get_db
from app.models import DamageReport, User
from app.schemas.dispute import DisputeOut, DisputeRow, ResolveIn
from app.services import booking_views, damage_service
from app.services.listing_service import image_url

router = APIRouter(prefix="/admin/disputes", tags=["admin"])


def _cover(booking) -> str | None:
    images = booking.listing.images
    return image_url(booking.listing, images[0]) if images else None


def _row(db: Session, d: DamageReport) -> dict:
    booking = d.booking
    provider = db.get(User, booking.listing.provider_id)
    return dict(damage_id=d.damage_id, booking_id=booking.booking_id, booking_status=booking.booking_status,
                status=d.status, outfit=booking.listing.name, cover_url=_cover(booking), description=d.description,
                customer_name=booking.customer.name,
                provider_name=provider.boutique_name or provider.name,
                reported_by_provider=d.reported_by == provider.user_id, claim_amount=d.claim_amount,
                deposit=booking.payment.deposit_amount, provider_amount=d.provider_amount)


@router.get("", response_model=list[DisputeRow])
def list_disputes(resolved: bool = False, admin: User = Depends(current_admin),
                  db: Session = Depends(get_db)) -> list[DisputeRow]:
    return [DisputeRow(**_row(db, d)) for d in damage_service.disputes(db, resolved)]


@router.get("/{damage_id}", response_model=DisputeOut)
def get_dispute(damage_id: int, admin: User = Depends(current_admin), db: Session = Depends(get_db)) -> DisputeOut:
    d = damage_service.get(db, damage_id)
    return DisputeOut(**_row(db, d), booking=booking_views.to_out(db, d.booking))


@router.post("/{damage_id}/resolve", response_model=DisputeOut)
def resolve_dispute(damage_id: int, data: ResolveIn, admin: User = Depends(current_admin),
                    db: Session = Depends(get_db)) -> DisputeOut:
    d = damage_service.get(db, damage_id, lock=True)
    damage_service.resolve(db, admin, d, data.provider_amount, data.resolution)
    return DisputeOut(**_row(db, d), booking=booking_views.to_out(db, d.booking))
