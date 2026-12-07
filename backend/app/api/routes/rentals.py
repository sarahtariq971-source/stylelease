"""/api/bookings/{id}/… after acceptance: payment through the test gateway (F11), handover and return
with condition photos (F13), and damage reports (F14). Every route checks that the caller is the
booking's customer or provider, and each service checks which of them may act (SRDS 4.2 item 9)."""
from fastapi import APIRouter, Depends, File, Query, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.api.deps import current_customer, current_provider, current_user
from app.core.errors import ApiError
from app.db.session import get_db
from app.models import Booking, User
from app.models.enums import PhotoType
from app.schemas.booking import BookingOut, ChargeIn, DamageIn, ReceiptIn, ResponseIn
from app.services import (booking_service, booking_views, condition_photo_service, damage_service,
                          payment_service, rental_service)
from app.storage import photos

router = APIRouter(prefix="/bookings/{booking_id}", tags=["rentals"])


def _locked(booking_id: int, user: User, db: Session) -> Booking:
    return booking_service.get_for(db, user, booking_id, lock=True)


@router.post("/payment/start", response_model=BookingOut)
def start_payment(booking_id: int, user: User = Depends(current_customer), db: Session = Depends(get_db)) -> BookingOut:
    return booking_views.for_viewer(db, user, payment_service.start(db, user, _locked(booking_id, user, db)))


@router.post("/payment/charge")
def charge(booking_id: int, data: ChargeIn, user: User = Depends(current_customer),
           db: Session = Depends(get_db)) -> dict[str, str]:
    booking = booking_service.get_for(db, user, booking_id)
    return {"receipt": payment_service.charge(db, user, booking, data)}


@router.post("/payment/confirm", response_model=BookingOut)
def confirm_payment(booking_id: int, data: ReceiptIn, user: User = Depends(current_customer),
                    db: Session = Depends(get_db)) -> BookingOut:
    booking = _locked(booking_id, user, db)
    return booking_views.for_viewer(db, user, payment_service.confirm(db, user, booking, data.receipt))


@router.post("/photos", response_model=BookingOut, status_code=201)
async def add_photo(booking_id: int, kind: PhotoType = Query(alias="type"), photo: UploadFile = File(...),
                    user: User = Depends(current_user), db: Session = Depends(get_db)) -> BookingOut:
    booking = _locked(booking_id, user, db)
    # Read one byte past the limit so an oversized file is refused without loading all of it.
    condition_photo_service.add(db, booking, kind, await photo.read(photos.LISTING_RULE.max_bytes + 1))
    return booking_views.for_viewer(db, user, booking)


@router.get("/photos/{photo_no}")
def photo_file(booking_id: int, photo_no: int, user: User = Depends(current_user),
               db: Session = Depends(get_db)) -> FileResponse:
    # Administrators may view the photos of a dispute (#359), so this skips the party-only lookup.
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise ApiError(404, "NOT_FOUND", "Photo not found.")
    path = condition_photo_service.file_for(user, booking, photo_no)
    return FileResponse(path, media_type=photos.media_type(path.name), headers={"Cache-Control": "private, no-store"})


@router.post("/handover", response_model=BookingOut)
def hand_over(booking_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)) -> BookingOut:
    return booking_views.for_viewer(db, user, rental_service.hand_over(db, user, _locked(booking_id, user, db)))


@router.post("/return", response_model=BookingOut)
def mark_returned(booking_id: int, user: User = Depends(current_provider), db: Session = Depends(get_db)) -> BookingOut:
    return booking_views.for_viewer(db, user, rental_service.mark_returned(db, user, _locked(booking_id, user, db)))


@router.post("/release-deposit", response_model=BookingOut)
def release_deposit(booking_id: int, user: User = Depends(current_provider), db: Session = Depends(get_db)) -> BookingOut:
    return booking_views.for_viewer(db, user, rental_service.release_deposit(db, user, _locked(booking_id, user, db)))


@router.post("/damage", response_model=BookingOut, status_code=201)
def report_damage(booking_id: int, data: DamageIn, user: User = Depends(current_user),
                  db: Session = Depends(get_db)) -> BookingOut:
    booking = _locked(booking_id, user, db)
    damage_service.report(db, user, booking, data)
    return booking_views.for_viewer(db, user, booking)


@router.post("/damage/response", response_model=BookingOut)
def respond_to_damage(booking_id: int, data: ResponseIn, user: User = Depends(current_user),
                      db: Session = Depends(get_db)) -> BookingOut:
    booking = _locked(booking_id, user, db)
    damage_service.respond(db, user, booking, data.response)
    return booking_views.for_viewer(db, user, booking)
