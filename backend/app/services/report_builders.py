"""The four reports of #367 to #370 (FR-065: users, clothing listings, bookings, platform activity)
for one date range. Each builder returns (empty, stats, chart title, bars, table head, table rows).
Bookings fall in a range by their rental start date; listings were created on their first photo's
day and users on their registered date (D9); activity is activity_service (D14)."""
from collections import Counter
from datetime import datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Booking, ClothingListing, DamageReport, ListingImage, ListingReport, User
from app.models.enums import AccountStatus, BookingStatus as S, ListingStatus, Role
from app.schemas.report import Bar, Stat
from app.services import activity_service
from app.services.availability_service import days_label
from app.services.booking_views import DONE, PAID

ROWS = 50
Built = tuple[bool, list[Stat], str, list[Bar], list[str], list[list[str]]]


def _pct(part: int, whole: int) -> str:
    return f"{round(part * 100 / whole)}%" if whole else ""


def _change(now: int, before: int) -> str:
    return f"{'+' if now >= before else ''}{round((now - before) * 100 / before)}% vs previous period" if before else ""


def _bars(counter: Counter, top: int = 5) -> list[Bar]:
    return [Bar(label=k, value=v) for k, v in counter.most_common(top)]


def users(db: Session, start: datetime, end: datetime) -> Built:
    span = end - start
    new = list(db.scalars(select(User).where(User.registered_date >= start, User.registered_date < end)
                          .order_by(User.registered_date.desc())))
    before = db.scalar(select(func.count()).select_from(User).where(User.registered_date >= start - span,
                                                                   User.registered_date < start))
    customers = sum(1 for u in new if u.role == Role.CUSTOMER)
    providers = sum(1 for u in new if u.role == Role.CLOTHING_PROVIDER)
    suspended = db.scalar(select(func.count()).select_from(User).where(User.account_status == AccountStatus.SUSPENDED))
    stats = [Stat(label="New users", value=str(len(new)), note=_change(len(new), before)),
             Stat(label="Customers", value=str(customers), note=_pct(customers, len(new))),
             Stat(label="Providers", value=str(providers), note=_pct(providers, len(new))),
             Stat(label="Suspended", value=str(suspended), note="all accounts")]
    names = {Role.CUSTOMER: "Customer", Role.CLOTHING_PROVIDER: "Provider", Role.ADMINISTRATOR: "Administrator"}
    rows = [[u.boutique_name or u.name, names[u.role], u.city or "—", f"{u.registered_date.day} {u.registered_date:%b}"]
            for u in new[:ROWS]]
    return (not new, stats, "New users by city", _bars(Counter(u.city or "Not set" for u in new)),
            ["Name", "Role", "City", "Joined"], rows)


def listings(db: Session, start: datetime, end: datetime) -> Built:
    by_status = dict(db.execute(select(ClothingListing.listing_status, func.count())
                                .group_by(ClothingListing.listing_status)).all())
    firsts = (select(ListingImage.listing_id, func.min(ListingImage.upload_date).label("at"))
              .group_by(ListingImage.listing_id).subquery())
    created = db.scalar(select(func.count()).select_from(firsts).where(firsts.c.at >= start, firsts.c.at < end))
    reports = db.scalar(select(func.count()).select_from(ListingReport).where(ListingReport.report_date >= start,
                                                                              ListingReport.report_date < end))
    rented = Counter(db.scalars(select(Booking.listing_id).where(Booking.booking_status.in_(PAID + DONE),
                                                                 Booking.start_date >= start.date(),
                                                                 Booking.start_date < end.date())))
    live = list(db.scalars(select(ClothingListing).where(ClothingListing.listing_status.in_(
        (ListingStatus.ACTIVE, ListingStatus.BOOKED, ListingStatus.FLAGGED)))))
    active = by_status.get(ListingStatus.ACTIVE, 0) + by_status.get(ListingStatus.BOOKED, 0)
    stats = [Stat(label="Active", value=str(active), note=f"+{created} created"),
             Stat(label="Drafts", value=str(by_status.get(ListingStatus.DRAFT, 0)), note=""),
             Stat(label="Flagged", value=str(by_status.get(ListingStatus.FLAGGED, 0)),
                  note=f"{reports} reports in range"),
             Stat(label="Removed", value=str(by_status.get(ListingStatus.REMOVED, 0)), note="")]
    owners = select(User).where(User.user_id.in_({x.provider_id for x in live}))
    providers = {u.user_id: u.boutique_name or u.name for u in db.scalars(owners)} if live else {}
    top = sorted(live, key=lambda x: rented[x.listing_id], reverse=True)[:ROWS]
    rows = [[x.name or "Untitled", providers.get(x.provider_id, ""), x.category or "—",
             x.listing_status.value.capitalize(), str(rented[x.listing_id])] for x in top]
    return (not (created or reports or rented), stats, "Listings by category",
            _bars(Counter(x.category or "Not set" for x in live)),
            ["Listing", "Provider", "Category", "Status", "Rentals"], rows)


def bookings(db: Session, start: datetime, end: datetime) -> Built:
    span = end - start

    def in_range(a: datetime, b: datetime):
        return select(Booking).where(Booking.start_date >= a.date(), Booking.start_date < b.date())

    found = list(db.scalars(in_range(start, end).order_by(Booking.start_date.desc())))
    before = db.scalar(select(func.count()).select_from(in_range(start - span, start).subquery()))
    done = sum(1 for b in found if b.booking_status in DONE)
    stopped = sum(1 for b in found if b.booking_status in (S.REJECTED, S.CANCELLED))
    disputed = len(set(db.scalars(select(DamageReport.booking_id).where(
        DamageReport.booking_id.in_([b.booking_id for b in found]))))) if found else 0
    stats = [Stat(label="Bookings", value=str(len(found)), note=_change(len(found), before)),
             Stat(label="Completed", value=str(done), note=_pct(done, len(found))),
             Stat(label="Rejected / cancelled", value=str(stopped), note=_pct(stopped, len(found))),
             Stat(label="Disputes", value=str(disputed), note=_pct(disputed, len(found)))]
    occasions = Counter(o for b in found for o in (b.listing.occasion or "").split(",") if o)
    rows = [[f"SL-B-{b.booking_id:04d}", b.listing.name or "Untitled",
             b.booking_status.value.replace("_", " ").capitalize(), days_label(b.start_date, b.end_date),
             f"{b.payment.rental_amount:,}" if b.payment else "—"] for b in found[:ROWS]]
    return (not found, stats, "Bookings by occasion", _bars(occasions),
            ["Booking", "Outfit", "Status", "Dates", "Rent (PKR)"], rows)


def activity(db: Session, start: datetime, end: datetime) -> Built:
    events = activity_service.feed(db, start, end - timedelta(microseconds=1))
    kinds = Counter(e.kind for e in events)
    requests = sum(1 for e in events if e.text.startswith("New rental request"))
    firsts = (select(func.min(ListingImage.upload_date).label("at")).group_by(ListingImage.listing_id).subquery())
    created = db.scalar(select(func.count()).select_from(firsts).where(firsts.c.at >= start, firsts.c.at < end))
    stats = [Stat(label="Registrations", value=str(kinds["Registration"]), note=""),
             Stat(label="Listings created", value=str(created), note=""),
             Stat(label="Requests sent", value=str(requests), note=""),
             Stat(label="Admin actions", value=str(kinds["Admin"]), note="")]
    rows = [[f"{e.at.day} {e.at:%b %H:%M}", e.kind, e.text] for e in events[:ROWS]]
    return (not events, stats, "Activity by type", _bars(kinds, 7), ["Time", "Type", "Details"], rows)


BUILDERS = {"users": users, "listings": listings, "bookings": bookings, "activity": activity}
