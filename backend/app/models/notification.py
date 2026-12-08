"""ERD `Notification` (figure 5.4) plus booking_id (approved 7 Dec 2026): in-app notifications and
reminders (FR-056, FR-057, figure 5.5.9 sendNotification). `type` holds the event, for example
BOOKING_ACCEPTED or REMINDER_RETURN; the screen turns it into the title, icon and tab."""
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Notification(Base):
    __tablename__ = "notification"

    notification_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("app_user.user_id"), index=True)
    type: Mapped[str] = mapped_column(String(40))
    message: Mapped[str] = mapped_column(Text)
    sent_date: Mapped[datetime] = mapped_column(DateTime)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    booking_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("booking.booking_id"), index=True)
