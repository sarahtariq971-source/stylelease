"""Responses for /api/notifications (FR-056, FR-057, #229 to #240)."""
from datetime import datetime
from typing import Literal

from app.schemas.rules import CamelModel

NotificationTab = Literal["all", "unread", "bookings", "reminders"]


class NotificationOut(CamelModel):
    notification_id: int
    type: str
    message: str
    sent_date: datetime
    is_read: bool
    booking_id: int | None


class NotificationListOut(CamelModel):
    items: list[NotificationOut]
    unread: int
