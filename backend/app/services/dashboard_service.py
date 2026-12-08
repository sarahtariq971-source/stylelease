"""Administrator dashboard (F18, FR-061, FR-062, UC-09 steps 1 and 2, figure 5.6 "Administrator
Dashboard"). Counts come from the tables; a booking's request time is its request notification
(D9) and a listing's created time its first photo; the feed is activity_service (D14)."""
from datetime import timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.security import utcnow
from app.models import Booking, ClothingListing, DamageReport, ListingImage, ListingReport, Notification, User
from app.models.enums import BookingStatus as S
from app.models.enums import DamageStatus, ListingStatus, Role
from app.schemas.dashboard import ActivityItem, Dashboard, QueueItem, WeekBar
from app.services import activity_service
from app.services.booking_views import DONE

DISPUTED = (S.DAMAGE_REPORTED, S.DISPUTE_UNDER_REVIEW)
STATUS_GROUPS = {"Pending": (S.PENDING_APPROVAL,), "Confirmed": (S.CONFIRMED,), "Active": (S.RENTAL_ACTIVE,),
                 "Completed": DONE, "Disputed": DISPUTED, "Cancelled": (S.CANCELLED,)}


def _requests(since):
    """(booking id, request time) of every booking requested since the given time (D9)."""
    return (select(Notification.booking_id, Notification.sent_date)
            .where(Notification.type == "REQUEST_NEW", Notification.sent_date >= since))


def _queue(db: Session) -> list[QueueItem]:
    """#319 action queue: flagged listings and open disputes, newest first, at most six."""
    items = []
    for listing in db.scalars(select(ClothingListing).where(ClothingListing.listing_status == ListingStatus.FLAGGED)
                              .order_by(ClothingListing.listing_id.desc()).limit(6)):
        reason = db.scalar(select(ListingReport.reason).where(ListingReport.listing_id == listing.listing_id)
                           .order_by(ListingReport.report_date.desc()).limit(1))
        items.append(QueueItem(kind="Flagged", text=f"{listing.name} · {(reason or 'reported').lower()}",
                               href="/admin/listings"))
    for d in db.scalars(select(DamageReport).where(DamageReport.status == DamageStatus.REPORTED)
                        .order_by(DamageReport.damage_id.desc()).limit(6)):
        items.append(QueueItem(kind="Dispute", text=f"SL-B-{d.booking_id:04d} · claim PKR {d.claim_amount:,}",
                               href=f"/admin/disputes/{d.damage_id}"))
    return items[:6]


def _weeks(db: Session, now) -> list[WeekBar]:
    """#319 "Bookings per week": requests in each of the last eight weeks, W8 being this week."""
    times = [at for _, at in db.execute(_requests(now - timedelta(weeks=8)))]
    return [WeekBar(label=f"W{i + 1}",
                    count=sum(1 for at in times if timedelta(weeks=7 - i) < now - at <= timedelta(weeks=8 - i)))
            for i in range(8)]


def overview(db: Session, days: int) -> Dashboard:
    now = utcnow()
    since = now - timedelta(days=days)
    roles = dict(db.execute(select(User.role, func.count()).group_by(User.role)).all())
    listings = dict(db.execute(select(ClothingListing.listing_status, func.count())
                               .group_by(ClothingListing.listing_status)).all())
    firsts = select(func.min(ListingImage.upload_date).label("at")).group_by(ListingImage.listing_id).subquery()
    requested = {bid: at for bid, at in db.execute(_requests(since))}
    statuses = dict(db.execute(select(Booking.booking_id, Booking.booking_status)
                               .where(Booking.booking_id.in_(requested))).all()) if requested else {}
    all_status = dict(db.execute(select(Booking.booking_status, func.count())
                                 .group_by(Booking.booking_status)).all())
    flagged = listings.get(ListingStatus.FLAGGED, 0)
    disputes = db.scalar(select(func.count()).select_from(DamageReport)
                         .where(DamageReport.status == DamageStatus.REPORTED))
    return Dashboard(
        days=days, users=sum(roles.values()), customers=roles.get(Role.CUSTOMER, 0),
        providers=roles.get(Role.CLOTHING_PROVIDER, 0), admins=roles.get(Role.ADMINISTRATOR, 0),
        active_listings=listings.get(ListingStatus.ACTIVE, 0) + listings.get(ListingStatus.BOOKED, 0),
        new_listings=db.scalar(select(func.count()).select_from(firsts).where(firsts.c.at >= since)),
        bookings=len(requested), completed=sum(1 for s in statuses.values() if s in DONE),
        disputed=sum(1 for s in statuses.values() if s in DISPUTED), flagged_listings=flagged,
        open_disputes=disputes,
        weeks=_weeks(db, now),
        status_counts={k: sum(all_status.get(s, 0) for s in v) for k, v in STATUS_GROUPS.items()},
        queue=_queue(db),
        activity=[ActivityItem(at=e.at, kind=e.kind, text=e.text)
                  for e in activity_service.feed(db, since, now)[:8]])
