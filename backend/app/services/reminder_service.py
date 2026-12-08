"""Rental and return reminders (FR-057, #231; D16, 7 Dec 2026): the day before a paid booking's
handover and the day before an active rental is due back, the customer and the provider each get one
reminder. A built-in timer (`start_timer`) runs the check every 15 minutes; the notification's
booking_id makes sure nobody is reminded twice."""
import asyncio
import logging
from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models import Booking, Notification, User
from app.models.enums import BookingStatus, HandoverOption
from app.services.availability_service import short_name
from app.services.notification_service import add

INTERVAL_SECONDS = 15 * 60
log = logging.getLogger(__name__)


def _already(db: Session, user_id: int, kind: str, booking_id: int) -> bool:
    return db.scalar(select(Notification.notification_id).where(
        Notification.user_id == user_id, Notification.type == kind, Notification.booking_id == booking_id).limit(1)) is not None


def _remind(db: Session, user_id: int, kind: str, booking: Booking, text: str) -> int:
    if _already(db, user_id, kind, booking.booking_id):
        return 0
    add(db, user_id, kind, text, booking.booking_id)
    return 1


def run(db: Session, today: date) -> int:
    """Creates the reminders due for `today`; returns how many were created."""
    tomorrow = today + timedelta(days=1)
    made = 0
    pickups = db.scalars(select(Booking).where(Booking.booking_status == BookingStatus.CONFIRMED,
                                               Booking.start_date == tomorrow))
    for b in pickups:
        provider, outfit, who = db.get(User, b.listing.provider_id), b.listing.name, short_name(b.customer.name)
        how = "Delivery" if b.handover_option == HandoverOption.DELIVERY else "Pickup"
        made += _remind(db, b.customer_id, "REMINDER_PICKUP", b,
                        f"{how} tomorrow: {outfit}, {tomorrow:%a %d %b}. Remember your handover photos.")
        made += _remind(db, provider.user_id, "REMINDER_PICKUP", b,
                        f"Hand over {outfit} to {who} tomorrow, {tomorrow:%a %d %b}. Take your handover photos.")
    returns = db.scalars(select(Booking).where(Booking.booking_status == BookingStatus.RENTAL_ACTIVE,
                                               Booking.end_date == tomorrow))
    for b in returns:
        provider, outfit, who = db.get(User, b.listing.provider_id), b.listing.name, short_name(b.customer.name)
        made += _remind(db, b.customer_id, "REMINDER_RETURN", b,
                        f"Return due tomorrow: {outfit}, {tomorrow:%a %d %b}. Take your return photos.")
        made += _remind(db, provider.user_id, "REMINDER_RETURN", b,
                        f"{outfit} comes back from {who} tomorrow, {tomorrow:%a %d %b}.")
    db.commit()
    return made


def _run_once() -> None:
    with SessionLocal() as db:
        run(db, date.today())


async def start_timer() -> None:
    """Runs for as long as the server runs; one failed check is logged and the next one tries again."""
    while True:
        try:
            await asyncio.to_thread(_run_once)
        except Exception:  # noqa: BLE001 - the timer must survive a database hiccup
            log.exception("Reminder check failed")
        await asyncio.sleep(INTERVAL_SECONDS)
