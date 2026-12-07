"""ERD `ConditionPhoto` (figure 5.4): weak entity keyed by (booking_id, photo_no), taken at handover
(BEFORE) and at return (AFTER) for damage checks (FR-049). Files live in backend/uploads/condition
and are served only to the booking's customer, its provider and administrators (SRDS 4.2 items 8, 15)."""
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import PhotoType


class ConditionPhoto(Base):
    __tablename__ = "condition_photo"

    booking_id: Mapped[int] = mapped_column(Integer, ForeignKey("booking.booking_id"), primary_key=True)
    photo_no: Mapped[int] = mapped_column(Integer, primary_key=True)
    image_path: Mapped[str] = mapped_column(String(255))
    photo_type: Mapped[PhotoType] = mapped_column(Enum(PhotoType, values_callable=lambda e: [m.value for m in e]))
    upload_date: Mapped[datetime] = mapped_column(DateTime)

    booking = relationship("Booking", back_populates="photos")
