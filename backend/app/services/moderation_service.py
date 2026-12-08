"""Listing reports and moderation (F20, FR-063, UC-09, figure 5.6 "Active Listing → Listing reported →
Flagged → Admin approves → Active Listing, or Admin removes → Removed"). Only an Active listing can be
reported (DECISIONS 8 Dec 2026); a report flags it at once, which hides it from browse. Reports are
kept as history (D13)."""
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import utcnow
from app.models import Booking, ClothingListing, ListingReport, User
from app.models.enums import ListingStatus
from app.schemas.moderation import AdminListingDetail, AdminListingPage, AdminListingRow, ListingCounts, ReportOut
from app.services import browse_service, notification_service, ratings, rental_service
from app.services.booking_views import DONE, PAID
from app.services.listing_service import image_url

PAGE_SIZE = 10


def report(db: Session, customer: User, listing_id: int, reason: str) -> None:
    """#448: one report per customer and listing."""
    browse_service.get_visible(db, listing_id)
    listing = db.scalar(select(ClothingListing).where(ClothingListing.listing_id == listing_id).with_for_update())
    if listing.listing_status != ListingStatus.ACTIVE:
        raise ApiError(409, "NOT_REPORTABLE", "Only outfits that are available can be reported.")
    if db.scalar(select(ListingReport.listing_report_id).where(ListingReport.listing_id == listing_id,
                                                               ListingReport.reporter_id == customer.user_id)):
        raise ApiError(409, "ALREADY_REPORTED", "You have already reported this outfit. The admin team is on it.")
    db.add(ListingReport(listing_id=listing_id, reporter_id=customer.user_id, reason=reason, report_date=utcnow()))
    listing.listing_status = ListingStatus.FLAGGED
    for admin_id in notification_service.admins(db):
        notification_service.add(db, admin_id, "LISTING_REPORTED", f"{listing.name} was reported: {reason}.")
    notification_service.add(db, listing.provider_id, "LISTING_FLAGGED",
                             f"{listing.name} was reported and is hidden while the admin team reviews it.")
    db.commit()


def _reports(listing_id: int):
    return (select(ListingReport).where(ListingReport.listing_id == listing_id)
            .order_by(ListingReport.report_date.desc()))


def _rentals(db: Session, listing_id: int, statuses) -> int:
    return db.scalar(select(func.count()).select_from(Booking)
                     .where(Booking.listing_id == listing_id, Booking.booking_status.in_(statuses)))


def _row(db: Session, listing: ClothingListing) -> AdminListingRow:
    provider = db.get(User, listing.provider_id)
    reports = list(db.scalars(_reports(listing.listing_id)))
    cover = listing.images[0] if listing.images else None
    return AdminListingRow(listing_id=listing.listing_id, name=listing.name,
                           provider_name=provider.boutique_name or provider.name,
                           cover_url=image_url(listing, cover) if cover else None, category=listing.category,
                           status=listing.listing_status, rental_price=listing.rental_price,
                           bookings=_rentals(db, listing.listing_id, PAID + DONE), report_count=len(reports),
                           latest_reason=reports[0].reason if reports else None)


def counts(db: Session) -> ListingCounts:
    by_status = dict(db.execute(select(ClothingListing.listing_status, func.count())
                                .group_by(ClothingListing.listing_status)).all())
    return ListingCounts(reported=by_status.get(ListingStatus.FLAGGED, 0), all=sum(by_status.values()),
                         removed=by_status.get(ListingStatus.REMOVED, 0))


def search(db: Session, tab: str, q: str | None, status: ListingStatus | None, page: int) -> AdminListingPage:
    """#335 reported queue (latest report first), #336 all listings, Removed tab; newest first."""
    query = select(ClothingListing)
    if tab == "reported":
        latest = (select(ListingReport.listing_id, func.max(ListingReport.report_date).label("at"))
                  .group_by(ListingReport.listing_id).subquery())
        query = (query.outerjoin(latest, latest.c.listing_id == ClothingListing.listing_id)
                 .where(ClothingListing.listing_status == ListingStatus.FLAGGED).order_by(latest.c.at.desc()))
    else:
        if tab == "removed":
            query = query.where(ClothingListing.listing_status == ListingStatus.REMOVED)
        elif status:
            query = query.where(ClothingListing.listing_status == status)
        if q and q.strip():
            query = query.join(User, User.user_id == ClothingListing.provider_id).where(
                ClothingListing.name.contains(q.strip(), autoescape=True)
                | User.name.contains(q.strip(), autoescape=True)
                | User.boutique_name.contains(q.strip(), autoescape=True))
        query = query.order_by(ClothingListing.listing_id.desc())
    total = db.scalar(select(func.count()).select_from(query.order_by(None).subquery()))
    rows = db.scalars(query.offset((page - 1) * PAGE_SIZE).limit(PAGE_SIZE))
    return AdminListingPage(items=[_row(db, r) for r in rows], total=total, page=page,
                            pages=max(1, -(-total // PAGE_SIZE)))


def get(db: Session, listing_id: int, lock: bool = False) -> ClothingListing:
    query = select(ClothingListing).where(ClothingListing.listing_id == listing_id)
    listing = db.scalar(query.with_for_update() if lock else query)
    if listing is None:
        raise ApiError(404, "NOT_FOUND", "This listing does not exist.")
    return listing


def _future(db: Session, listing_id: int) -> list[Booking]:
    return list(db.scalars(select(Booking).where(Booking.listing_id == listing_id,
                                                 Booking.booking_status.in_(rental_service.BEFORE_HANDOVER))))


def detail(db: Session, listing: ClothingListing) -> AdminListingDetail:
    """#335 right-hand card: photos, reports, history and what removing it would cancel."""
    first = min((i.upload_date for i in listing.images), default=None)
    return AdminListingDetail(
        **_row(db, listing).model_dump(), listed_date=first.date() if first else None,
        completed_rentals=_rentals(db, listing.listing_id, DONE),
        rating=ratings.listing_rating(db, listing.listing_id),
        photos=[image_url(listing, i) for i in listing.images],
        reports=[ReportOut(reason=r.reason, report_date=r.report_date)
                 for r in db.scalars(_reports(listing.listing_id))],
        future_bookings=len(_future(db, listing.listing_id)))


def _flagged_only(listing: ClothingListing) -> None:
    if listing.listing_status != ListingStatus.FLAGGED:
        raise ApiError(409, "NOT_FLAGGED", "Only a reported listing can be moderated. Refresh to see its status.")


def _tell_reporters(db: Session, listing: ClothingListing, text: str) -> None:
    reporters = select(ListingReport.reporter_id).where(ListingReport.listing_id == listing.listing_id)
    for reporter_id in set(db.scalars(reporters)):
        notification_service.add(db, reporter_id, "REPORT_REVIEWED", text)


def _with_note(text: str, note: str | None) -> str:
    return f"{text} Note from the admin team: {note}" if note else text


def dismiss(db: Session, listing: ClothingListing, note: str | None) -> None:
    """#337, toast #422 "Admin approves": back to Active, or Booked if a paid rental holds it."""
    _flagged_only(listing)
    listing.listing_status = ListingStatus.ACTIVE
    rental_service.sync_listing(db, listing)
    notification_service.add(db, listing.provider_id, "LISTING_APPROVED",
                             _with_note(f"{listing.name} was reviewed and is live again.", note))
    _tell_reporters(db, listing,
                    f"Thanks for your report on {listing.name}. The admin team reviewed it and kept it live.")
    db.commit()


def ask_fix(db: Session, listing: ClothingListing, note: str | None) -> None:
    """#335 "Ask provider to fix": the note goes to the provider; the listing stays Flagged (hidden)."""
    _flagged_only(listing)
    if not note or len(note) < 5:
        raise ApiError(422, "VALIDATION_ERROR", "Please fix the 1 highlighted field.",
                       fields={"note": "Write what the provider should fix"})
    notification_service.add(db, listing.provider_id, "LISTING_FIX", f"Please update {listing.name}: {note}")
    db.commit()


def remove(db: Session, listing: ClothingListing, note: str | None) -> int:
    """#338, #458, toast #423 "Admin removes": Removed; bookings not yet handed over are cancelled and
    paid ones refunded. Rentals already with the customer carry on. Returns how many were cancelled."""
    _flagged_only(listing)
    if not note or len(note) < 5:
        raise ApiError(422, "VALIDATION_ERROR", "Please fix the 1 highlighted field.",
                       fields={"note": "Write a note for the provider"})
    future = _future(db, listing.listing_id)
    for booking in future:
        rental_service.cancel_by_admin(db, booking, "The outfit was removed by the admin team.")
    listing.listing_status = ListingStatus.REMOVED
    notification_service.add(db, listing.provider_id, "LISTING_REMOVED",
                             _with_note(f"{listing.name} was removed by the admin team.", note))
    _tell_reporters(db, listing, f"Thanks for your report on {listing.name}. The admin team removed it.")
    db.commit()
    return len(future)
