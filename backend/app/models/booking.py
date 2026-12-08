"""ERD `Booking` (figure 5.4), created with Module 2 (decision 6 Dec 2026) so listing rules can
see bookings; rows are written from F10 on. /totalAmount is derived, so it is not stored.
customer_note, reject_reason and cancel_reason were approved on 7 Dec 2026 (D10)."""
from datetime import date

from sqlalchemy import Date, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import BookingStatus, HandoverOption


def _enum(cls: type) -> Enum:
    return Enum(cls, values_callable=lambda e: [m.value for m in e])


class Booking(Base):
    __tablename__ = "booking"

    booking_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    customer_id: Mapped[int] = mapped_column(Integer, ForeignKey("app_user.user_id"), index=True)
    listing_id: Mapped[int] = mapped_column(Integer, ForeignKey("clothing_listing.listing_id"), index=True)
    start_date: Mapped[date] = mapped_column(Date)
    end_date: Mapped[date] = mapped_column(Date)
    handover_option: Mapped[HandoverOption] = mapped_column(_enum(HandoverOption))
    booking_status: Mapped[BookingStatus] = mapped_column(_enum(BookingStatus))
    customer_note: Mapped[str | None] = mapped_column(Text)
    reject_reason: Mapped[str | None] = mapped_column(String(255))
    cancel_reason: Mapped[str | None] = mapped_column(String(255))

    customer = relationship("User")
    listing = relationship("ClothingListing")
    payment = relationship("Payment", back_populates="booking", uselist=False)
    photos = relationship("ConditionPhoto", back_populates="booking", order_by="ConditionPhoto.photo_no")
    damage_reports = relationship("DamageReport", back_populates="booking", order_by="DamageReport.damage_id")
    review = relationship("Review", back_populates="booking", uselist=False)
