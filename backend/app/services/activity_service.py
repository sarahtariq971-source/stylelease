"""Platform activity (FR-062, D14): derived from records that already carry a time, with no activity
table: registrations (User.registeredDate), listing reports, booking steps and admin decisions
(their notifications' sentDate), payments (Payment.paymentDate) and reviews (Review.reviewDate).
Used by the dashboard feed (#319) and the activity report (#370)."""
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import ClothingListing, ListingReport, Notification, Payment, Review, User

# Booking and admin events, from the one notification each event creates for this side.
EVENTS = {"REQUEST_NEW": "New rental request", "DISPUTE_NEW": "Dispute opened", "BOOKING_ACCEPTED": "Booking accepted",
          "BOOKING_REJECTED": "Request rejected", "RENTAL_STARTED": "Outfit handed over",
          "RETURN_RECEIVED": "Outfit returned", "DISPUTE_RESOLVED": "Dispute resolved",
          "ADMIN_CANCELLED": "Booking cancelled by an admin", "ACCOUNT_SUSPENDED": "Account suspended",
          "ACCOUNT_REACTIVATED": "Account reactivated", "LISTING_REMOVED": "Listing removed by an admin",
          "LISTING_APPROVED": "Report dismissed, listing live again"}
ONE_PER_BOOKING = {"REQUEST_NEW", "DISPUTE_NEW", "BOOKING_ACCEPTED", "BOOKING_REJECTED", "RENTAL_STARTED",
                   "RETURN_RECEIVED", "DISPUTE_RESOLVED", "ADMIN_CANCELLED"}


@dataclass
class Event:
    at: datetime
    kind: str
    text: str


def _code(booking_id: int) -> str:
    return f"SL-B-{booking_id:04d}"


def feed(db: Session, start: datetime, end: datetime) -> list[Event]:
    """Every event between start and end, newest first."""
    events: list[Event] = []
    for u in db.scalars(select(User).where(User.registered_date.between(start, end))):
        events.append(Event(u.registered_date, "Registration",
                            f"New {u.role.value.replace('_', ' ').lower()} registered · {u.email}"))
    for r, name in db.execute(select(ListingReport, ClothingListing.name).join(
            ClothingListing, ClothingListing.listing_id == ListingReport.listing_id)
            .where(ListingReport.report_date.between(start, end))):
        events.append(Event(r.report_date, "Listing report",
                            f"{name or 'A listing'} reported by a customer · {r.reason}"))
    for p in db.scalars(select(Payment).where(Payment.payment_date.between(start, end))):
        events.append(Event(p.payment_date, "Payment", f"Payment received · {_code(p.booking_id)} · "
                                                     f"PKR {p.rental_amount + p.deposit_amount:,}"))
    for r in db.scalars(select(Review).where(Review.review_date.between(start, end))):
        events.append(Event(r.review_date, "Review", f"New {r.rating}★ review · {_code(r.booking_id)}"))
    seen: set[tuple[str, int]] = set()
    notes = select(Notification).where(Notification.type.in_(EVENTS), Notification.sent_date.between(start, end))
    for n in db.scalars(notes.order_by(Notification.sent_date)):
        if n.type in ONE_PER_BOOKING:
            if n.booking_id is None or (n.type, n.booking_id) in seen:
                continue
            seen.add((n.type, n.booking_id))
            events.append(Event(n.sent_date, "Booking", f"{EVENTS[n.type]} · {_code(n.booking_id)}"))
        else:
            events.append(Event(n.sent_date, "Admin", f"{EVENTS[n.type]} · {n.message}"))
    return sorted(events, key=lambda e: e.at, reverse=True)
