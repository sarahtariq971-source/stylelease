"""/api/bookings and /api/provider/requests: rental requests and the provider's answers (FR-041 to
FR-044, FR-047, UC-07, figure 5.5.8 with the D17 accept/reject step). Customers request and cancel,
providers accept and reject; each side only ever sees its own bookings (SRDS 4.2 item 9)."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import current_customer, current_provider, current_user
from app.db.session import get_db
from app.models import User
from app.models.enums import BookingStatus
from app.schemas.booking import BookingListOut, BookingOut, BookingRequestIn, CustomerTab, ReasonIn, TabName
from app.services import booking_service, booking_views, rental_service

router = APIRouter(tags=["bookings"])


@router.post("/bookings", response_model=BookingOut, status_code=201)
def request_booking(data: BookingRequestIn, user: User = Depends(current_customer),
                    db: Session = Depends(get_db)) -> BookingOut:
    return booking_views.for_viewer(db, user, booking_service.request(db, user, data))


@router.get("/bookings", response_model=BookingListOut)
def my_bookings(tab: CustomerTab = "requests", user: User = Depends(current_customer),
                db: Session = Depends(get_db)) -> BookingListOut:
    return booking_views.customer_list(db, user, tab)


@router.get("/bookings/{booking_id}", response_model=BookingOut)
def get_booking(booking_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)) -> BookingOut:
    return booking_views.for_viewer(db, user, booking_service.get_for(db, user, booking_id))


@router.post("/bookings/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(booking_id: int, data: ReasonIn, user: User = Depends(current_customer),
                   db: Session = Depends(get_db)) -> BookingOut:
    booking = booking_service.get_for(db, user, booking_id, lock=True)
    # #442 a pending request, or #443 a paid booking before handover (refunded, figure 5.6).
    cancel = rental_service.cancel_paid if booking.booking_status == BookingStatus.CONFIRMED else booking_service.cancel_request
    return booking_views.for_viewer(db, user, cancel(db, user, booking, data.reason))


@router.get("/provider/requests", response_model=BookingListOut)
def provider_requests(tab: TabName = "new", user: User = Depends(current_provider),
                      db: Session = Depends(get_db)) -> BookingListOut:
    return booking_views.provider_list(db, user, tab)


@router.post("/bookings/{booking_id}/accept", response_model=BookingOut)
def accept_booking(booking_id: int, user: User = Depends(current_provider), db: Session = Depends(get_db)) -> BookingOut:
    booking = booking_service.get_for(db, user, booking_id, lock=True)
    return booking_views.for_viewer(db, user, booking_service.accept(db, user, booking))


@router.post("/bookings/{booking_id}/reject", response_model=BookingOut)
def reject_booking(booking_id: int, data: ReasonIn, user: User = Depends(current_provider),
                   db: Session = Depends(get_db)) -> BookingOut:
    booking = booking_service.get_for(db, user, booking_id, lock=True)
    return booking_views.for_viewer(db, user, booking_service.reject(db, user, booking, data.reason))
