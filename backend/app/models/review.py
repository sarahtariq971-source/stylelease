"""ERD `Review` (figure 5.4): one review per completed booking (FR-052 to FR-054), with one optional
photo (D15) stored in backend/uploads/review like other photos (D2)."""
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Review(Base):
    __tablename__ = "review"

    review_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    booking_id: Mapped[int] = mapped_column(Integer, ForeignKey("booking.booking_id"), unique=True)
    rating: Mapped[int] = mapped_column(Integer)
    comment: Mapped[str] = mapped_column(Text)
    review_image: Mapped[str | None] = mapped_column(String(255))
    review_date: Mapped[datetime] = mapped_column(DateTime)

    booking = relationship("Booking", back_populates="review")
