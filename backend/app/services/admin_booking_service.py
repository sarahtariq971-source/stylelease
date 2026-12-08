"""Administrators monitor bookings (F21, FR-061, UC-09): every booking by status, overdue returns
(Rental active past the end date, #347), one booking's payment and history, and cancel with refund
before handover (#460, figure 5.6 "Cancel before handover"). The history is derived from the booking's
notifications (D9: no stored step times)."""
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import Booking, ClothingListing, Notification, User
from app.models.enums import BookingStatus as S
from app.schemas.admin_booking import AdminBookingDetail, AdminBookingPage, AdminBookingRow, HistoryStep
from app.services import csv_export, rental_service
from app.services.availability_service import days_label, short_name

PAGE_SIZE = 10
FILTERS = {"pending": (S.PENDING_APPROVAL,), "payment": (S.ACCEPTED, S.PAYMENT_PENDING), "confirmed": (S.CONFIRMED,),
           "active": (S.RENTAL_ACTIVE,), "disputed": (S.DAMAGE_REPORTED, S.DISPUTE_UNDER_REVIEW)}
# The first notification of each step marks when it happened.
STEPS = {"REQUEST_NEW": "Requested", "BOOKING_ACCEPTED": "Accepted", "BOOKING_REJECTED": "Rejected",
         "BOOKING_CONFIRMED": "Confirmed", "RENTAL_STARTED": "Rental active", "RETURN_RECEIVED": "Returned",
         "DAMAGE_REPORTED": "Damage reported", "DISPUTE_RESOLVED": "Dispute resolved",
         "DEPOSIT_REFUNDED": "Completed", "REQUEST_CANCELLED": "Cancelled", "BOOKING_CANCELLED": "Cancelled",
         "ADMIN_CANCELLED": "Cancelled by StyleLease"}
STATUS_TEXT = {s: s.value.replace("_", " ").capitalize() for s in S}


def _filtered(kind: str):
    query = select(Booking)
    if kind == "overdue":
        return query.where(Booking.booking_status == S.RENTAL_ACTIVE, Booking.end_date < date.today())
    return query.where(Booking.booking_status.in_(FILTERS[kind])) if kind in FILTERS else query


def _count(db: Session, query) -> int:
    return db.scalar(select(func.count()).select_from(query.subquery()))


def _row(db: Session, b: Booking) -> AdminBookingRow:
    provider = db.get(User, b.listing.provider_id)
    late = (date.today() - b.end_date).days if b.booking_status == S.RENTAL_ACTIVE else 0
    p = b.payment
    return AdminBookingRow(booking_id=b.booking_id, outfit=b.listing.name, customer_name=short_name(b.customer.name),
                           provider_name=provider.boutique_name or short_name(provider.name),
                           start_date=b.start_date, end_date=b.end_date, status=b.booking_status,
                           overdue_days=max(0, late), paid=p.rental_amount + p.deposit_amount if p else None,
                           deposit_status=p.deposit_status if p else None)


def search(db: Session, kind: str, page: int) -> AdminBookingPage:
    """#345 all bookings by status chip, newest request first; #347 overdue."""
    query = _filtered(kind)
    total = _count(db, query)
    rows = db.scalars(query.order_by(Booking.booking_id.desc()).offset((page - 1) * PAGE_SIZE).limit(PAGE_SIZE))
    counts = {k: _count(db, _filtered(k)) for k in ("all", *FILTERS, "overdue")}
    return AdminBookingPage(items=[_row(db, b) for b in rows], total=total, page=page,
                            pages=max(1, -(-total // PAGE_SIZE)), counts=counts)


def get(db: Session, booking_id: int, lock: bool = False) -> Booking:
    query = select(Booking).where(Booking.booking_id == booking_id)
    booking = db.scalar(query.with_for_update() if lock else query)
    if booking is None:
        raise ApiError(404, "NOT_FOUND", "This booking does not exist.")
    return booking


def _history(db: Session, b: Booking) -> list[HistoryStep]:
    seen: dict[str, HistoryStep] = {}
    for n in db.scalars(select(Notification).where(Notification.booking_id == b.booking_id)
                        .order_by(Notification.sent_date, Notification.notification_id)):
        label = STEPS.get(n.type)
        if label and label not in seen:
            seen[label] = HistoryStep(label=label, at=n.sent_date)
    return list(seen.values())


def detail(db: Session, b: Booking) -> AdminBookingDetail:
    """#346: parties, dates, handover, payment record and status history."""
    p = b.payment
    return AdminBookingDetail(**_row(db, b).model_dump(), customer_full_name=b.customer.name,
                              handover_option=b.handover_option, rental_amount=p.rental_amount if p else None,
                              deposit_amount=p.deposit_amount if p else None,
                              payment_date=p.payment_date if p else None,
                              history=_history(db, b), cancellable=b.booking_status in rental_service.BEFORE_HANDOVER)


def cancel(db: Session, booking: Booking, reason: str) -> None:
    """#460: rent and deposit refunded, dates released, both sides told (rental_service)."""
    rental_service.cancel_by_admin(db, booking, reason)
    db.commit()


def export_csv(db: Session, kind: str) -> str:
    """#345 "Export CSV" of the chosen chip (csv_export)."""
    def line(b: Booking) -> list:
        r = _row(db, b)
        deposit = r.deposit_status.value.replace("_", " ").capitalize() if r.deposit_status else ""
        return [f"SL-B-{r.booking_id:04d}", csv_export.cell(r.outfit or ""), csv_export.cell(r.customer_name),
                csv_export.cell(r.provider_name), csv_export.as_text(days_label(r.start_date, r.end_date)),
                STATUS_TEXT[r.status], r.paid or "", deposit]
    return csv_export.build(["Booking", "Outfit", "Customer", "Provider", "Dates", "Status", "Paid (PKR)", "Deposit"],
                            (line(b) for b in db.scalars(_filtered(kind).order_by(Booking.booking_id.desc()))))
