"""Clothing provider dashboard (F17, FR-044, FR-048, figure 5.6 "Clothing Provider Dashboard", #261 to
#266). Everything is read from the provider's own listings and bookings; a request's waiting time
comes from its request notification (D9). No new data is stored."""
from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.security import utcnow
from app.models import Booking, ClothingListing, Notification, Review, User
from app.models.enums import BookingStatus as S
from app.models.enums import ListingStatus
from app.schemas.provider_dashboard import ActionItem, FlaggedListing, ProviderDashboard, WeekDay
from app.services import ratings, review_service
from app.services.booking_views import for_viewer

# Figure 5.6: a booking holds the outfit from Confirmed until it is returned.
OUT = (S.CONFIRMED, S.RENTAL_ACTIVE)


def _hours_waiting(db: Session, booking_ids: list[int]) -> dict[int, int]:
    """Hours since each request was sent (D9: the request notification's sentDate)."""
    if not booking_ids:
        return {}
    now = utcnow()
    rows = db.execute(select(Notification.booking_id, func.min(Notification.sent_date))
                      .where(Notification.type == "REQUEST_NEW", Notification.booking_id.in_(booking_ids))
                      .group_by(Notification.booking_id))
    return {bid: int((now - at).total_seconds() // 3600) for bid, at in rows}


def _actions(db: Session, provider: User, bookings: list[Booking], today: date, waits: dict[int, int]) -> list[ActionItem]:
    """#261 "Needs your action": requests to answer (oldest first), handovers today, returns to check."""
    def item(kind, b):
        return ActionItem(kind=kind, booking=for_viewer(db, provider, b), waiting_hours=waits.get(b.booking_id))

    requests = sorted((b for b in bookings if b.booking_status == S.PENDING_APPROVAL),
                      key=lambda b: -waits.get(b.booking_id, -1))
    handovers = [b for b in bookings if b.booking_status == S.CONFIRMED and b.start_date == today]
    returns = [b for b in bookings if b.booking_status == S.RETURNED]
    return ([item("request", b) for b in requests] + [item("handover", b) for b in handovers]
            + [item("return", b) for b in returns])


def _week(bookings: list[Booking], today: date) -> list[WeekDay]:
    """#261 "This week", Monday to Sunday: days an outfit is out and days a return is due."""
    held = [b for b in bookings if b.booking_status in OUT]
    monday = today - timedelta(days=today.weekday())
    days = [monday + timedelta(days=i) for i in range(7)]
    return [WeekDay(day=d, out=any(b.start_date <= d < b.end_date for b in held),
                    return_due=any(b.end_date == d for b in held)) for d in days]


def overview(db: Session, provider: User) -> ProviderDashboard:
    today = date.today()
    listings = list(db.scalars(select(ClothingListing).where(ClothingListing.provider_id == provider.user_id)))
    status = [l.listing_status for l in listings]
    bookings = list(db.scalars(select(Booking).join(ClothingListing)
                               .where(ClothingListing.provider_id == provider.user_id)
                               .order_by(Booking.start_date, Booking.booking_id)))
    waiting = [b.booking_id for b in bookings if b.booking_status == S.PENDING_APPROVAL]
    waits = _hours_waiting(db, waiting)
    active = [b for b in bookings if b.booking_status == S.RENTAL_ACTIVE]
    latest = db.scalar(select(Review).join(Booking).join(ClothingListing)
                       .where(ClothingListing.provider_id == provider.user_id)
                       .order_by(Review.review_date.desc()).limit(1))
    return ProviderDashboard(
        # #262: "new" until the first outfit is published (drafts do not count).
        is_new=all(s == ListingStatus.DRAFT for s in status),
        has_pickup_address=bool(provider.pickup_address),
        active_listings=sum(s in (ListingStatus.ACTIVE, ListingStatus.BOOKED) for s in status),
        booked_now=status.count(ListingStatus.BOOKED),
        requests_waiting=len(waiting),
        oldest_request_hours=max(waits.values()) if waits else None,
        active_rentals=len(active),
        returns_due_today=sum(b.end_date == today for b in active),
        rating=ratings.provider_rating(db, provider.user_id),
        actions=_actions(db, provider, bookings, today, waits),
        week=_week(bookings, today),
        latest_review=review_service.to_out(latest) if latest else None,
        flagged=[FlaggedListing(listing_id=l.listing_id, name=l.name) for l in listings
                 if l.listing_status == ListingStatus.FLAGGED],
    )
