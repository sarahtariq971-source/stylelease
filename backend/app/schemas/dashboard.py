"""Shapes for /api/admin/dashboard (F18, FR-061, FR-062, #319 to #324)."""
from datetime import datetime

from app.schemas.rules import CamelModel


class WeekBar(CamelModel):
    label: str
    count: int


class QueueItem(CamelModel):
    kind: str
    text: str
    href: str


class ActivityItem(CamelModel):
    at: datetime
    kind: str
    text: str


class Dashboard(CamelModel):
    days: int
    users: int
    customers: int
    providers: int
    admins: int
    active_listings: int
    new_listings: int
    bookings: int
    completed: int
    disputed: int
    flagged_listings: int
    open_disputes: int
    weeks: list[WeekBar]
    status_counts: dict[str, int]
    queue: list[QueueItem]
    activity: list[ActivityItem]
