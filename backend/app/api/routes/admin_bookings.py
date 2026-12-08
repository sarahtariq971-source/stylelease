"""/api/admin/bookings: booking monitor for administrators (F21, FR-061, UC-09). Administrators only."""
from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.api.deps import current_admin
from app.db.session import get_db
from app.models import User
from app.schemas.admin_booking import AdminBookingDetail, AdminBookingPage, BookingFilter
from app.schemas.rules import ReasonIn
from app.services import admin_booking_service as svc

router = APIRouter(prefix="/admin/bookings", tags=["admin"])


@router.get("", response_model=AdminBookingPage)
def list_bookings(filter: BookingFilter = "all", page: int = Query(1, ge=1), admin: User = Depends(current_admin),
                  db: Session = Depends(get_db)) -> AdminBookingPage:
    return svc.search(db, filter, page)


@router.get("/export.csv")
def export_bookings(filter: BookingFilter = "all", admin: User = Depends(current_admin),
                    db: Session = Depends(get_db)) -> Response:
    return Response(svc.export_csv(db, filter), media_type="text/csv",
                    headers={"Content-Disposition": 'attachment; filename="stylelease-bookings.csv"'})


@router.get("/{booking_id}", response_model=AdminBookingDetail)
def get_booking(booking_id: int, admin: User = Depends(current_admin),
                db: Session = Depends(get_db)) -> AdminBookingDetail:
    return svc.detail(db, svc.get(db, booking_id))


@router.post("/{booking_id}/cancel", response_model=AdminBookingDetail)
def cancel_booking(booking_id: int, data: ReasonIn, admin: User = Depends(current_admin),
                   db: Session = Depends(get_db)) -> AdminBookingDetail:
    booking = svc.get(db, booking_id, lock=True)
    svc.cancel(db, booking, data.reason)
    return svc.detail(db, booking)
