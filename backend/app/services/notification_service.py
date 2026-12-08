"""In-app notifications (FR-056, UC-08 steps 1 and 2, figure 5.5.9 sendNotification(booking) →
<<Booking Update>>). Each booking event creates exactly one notification per person who needs it,
inside the same transaction as the change itself, so a notification never describes something that
was rolled back. Reminders (FR-057): reminder_service."""
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import utcnow
from app.models import Booking, Notification, User
from app.models.enums import Role
from app.services.availability_service import days_label, short_name

PAGE = 50
REMINDERS = ("REMINDER_PICKUP", "REMINDER_RETURN")


def add(db: Session, user_id: int, kind: str, message: str, booking_id: int | None = None) -> None:
    db.add(Notification(user_id=user_id, type=kind, message=message, booking_id=booking_id,
                        sent_date=utcnow(), is_read=False))


def _parties(db: Session, b: Booking) -> tuple[User, User, str, str, str]:
    provider = db.get(User, b.listing.provider_id)
    return (b.customer, provider, b.listing.name or "Your outfit", provider.boutique_name or provider.name,
            days_label(b.start_date, b.end_date))


def booking_event(db: Session, b: Booking, event: str, **extra) -> None:
    """The wording follows the Notifications board (#229, #232); amounts come in `extra`."""
    customer, provider, outfit, shop, dates = _parties(db, b)
    who = short_name(customer.name)
    to_customer = {
        "BOOKING_ACCEPTED": f"{shop} accepted {outfit} for {dates}. Pay rent and deposit to confirm.",
        "BOOKING_REJECTED": f"{shop} couldn’t accept {outfit}. Nothing was charged."
                            + (f" Reason: {b.reject_reason}" if b.reject_reason else ""),
        "BOOKING_CONFIRMED": f"Payment received. {outfit} is booked for {dates}.",
        "REFUND_SENT": f"Your refund of PKR {extra.get('amount', 0):,} for {outfit} is on its way.",
        "RENTAL_STARTED": f"{outfit} was handed over. Please return it by {b.end_date:%a %d %b}.",
        "RETURN_RECEIVED": f"{shop} received {outfit} back and is comparing the photos.",
        "DEPOSIT_REFUNDED": f"PKR {extra.get('amount', 0):,} deposit for {outfit} is on its way back to you.",
        "REVIEW_ASK": f"How was {outfit}? Rate it and tell others about {shop}.",
        "ADMIN_CANCELLED": f"StyleLease cancelled your booking for {outfit} ({dates}). Reason: {b.cancel_reason}",
    }
    to_provider = {
        "REQUEST_NEW": f"{who} asked for {outfit} for {dates} ({b.handover_option.lower()}).",
        "REQUEST_CANCELLED": f"{who} cancelled the request for {outfit} ({dates}).",
        "BOOKING_PAID": f"{who} paid for {outfit} ({dates}). Get it ready for handover.",
        "BOOKING_CANCELLED": f"{who} cancelled the paid booking for {outfit}. The dates are free again.",
        "RENTAL_STARTED": f"{outfit} is with {who} now. It is due back {b.end_date:%a %d %b}.",
        "ADMIN_CANCELLED": f"StyleLease cancelled {who}'s booking for {outfit} ({dates}). Reason: {b.cancel_reason}",
    }
    if event in to_customer:
        add(db, customer.user_id, event, to_customer[event], b.booking_id)
    if event in to_provider:
        add(db, provider.user_id, event, to_provider[event], b.booking_id)


def damage_event(db: Session, b: Booking, event: str, by_provider: bool, **extra) -> None:
    """FR-050, FR-051: the other side is asked to respond; admins see new reports; both sides hear
    the decision (#424)."""
    customer, provider, outfit, shop, _ = _parties(db, b)
    reporter, other = (provider, customer) if by_provider else (customer, provider)
    side = shop if by_provider else short_name(customer.name)
    if event == "DAMAGE_REPORTED":
        add(db, other.user_id, event, f"{side} reported a problem with {outfit}. Add your response for the admin.",
            b.booking_id)
        for admin_id in admins(db):
            add(db, admin_id, "DISPUTE_NEW", f"New damage report on {outfit} (SL-B-{b.booking_id:04d}).", b.booking_id)
    elif event == "DAMAGE_RESPONSE":
        add(db, reporter.user_id, event, f"The other side responded about {outfit}. An admin will review both sides.",
            b.booking_id)
    elif event == "DISPUTE_RESOLVED":
        text = (f"Admin decision on {outfit}: PKR {extra['to_provider']:,} to {shop}, "
                f"PKR {extra['refund']:,} refunded to {short_name(customer.name)}.")
        add(db, customer.user_id, event, text, b.booking_id)
        add(db, provider.user_id, event, text, b.booking_id)


def admins(db: Session) -> list[int]:
    return list(db.scalars(select(User.user_id).where(User.role == Role.ADMINISTRATOR)))


def _mine(user: User):
    return select(Notification).where(Notification.user_id == user.user_id)


def unread_count(db: Session, user: User) -> int:
    return db.scalar(select(func.count()).select_from(_mine(user).where(Notification.is_read.is_(False)).subquery()))


def list_for(db: Session, user: User, tab: str) -> list[Notification]:
    """#229 All, #230 Unread, Bookings, #231 Reminders: newest first, the latest 50."""
    query = _mine(user)
    if tab == "unread":
        query = query.where(Notification.is_read.is_(False))
    elif tab == "reminders":
        query = query.where(Notification.type.in_(REMINDERS))
    elif tab == "bookings":
        query = query.where(Notification.type.not_in(REMINDERS))
    return list(db.scalars(query.order_by(Notification.notification_id.desc()).limit(PAGE)))


def mark_read(db: Session, user: User, notification_id: int | None) -> None:
    """#419: one notification, or all of the user's own when no id is given. Someone else's
    notification reads as not found, so ids cannot be probed."""
    query = update(Notification).where(Notification.user_id == user.user_id)
    if notification_id is not None:
        if db.scalar(_mine(user).where(Notification.notification_id == notification_id)) is None:
            raise ApiError(404, "NOT_FOUND", "Notification not found.")
        query = query.where(Notification.notification_id == notification_id)
    db.execute(query.values(is_read=True))
    db.commit()
