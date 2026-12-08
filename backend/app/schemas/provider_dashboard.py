"""Shapes for /api/provider/dashboard (F17, FR-044, FR-048, #261 to #266)."""
from datetime import date
from typing import Literal

from app.schemas.booking import BookingOut
from app.schemas.review import Rating, ReviewOut
from app.schemas.rules import CamelModel


class ActionItem(CamelModel):
    """One row of "Needs your action": a request to answer, a handover today or a return to check."""
    kind: Literal["request", "handover", "return"]
    booking: BookingOut
    # Hours since the request notification (D9); None for requests made before notifications existed.
    waiting_hours: int | None


class WeekDay(CamelModel):
    day: date
    out: bool
    return_due: bool


class FlaggedListing(CamelModel):
    listing_id: int
    name: str | None


class ProviderDashboard(CamelModel):
    is_new: bool
    has_pickup_address: bool
    active_listings: int
    booked_now: int
    requests_waiting: int
    oldest_request_hours: int | None
    active_rentals: int
    returns_due_today: int
    rating: Rating
    actions: list[ActionItem]
    week: list[WeekDay]
    latest_review: ReviewOut | None
    flagged: list[FlaggedListing]
