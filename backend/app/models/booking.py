"""ERD `Booking` (figure 5.4), created with Module 2 (decision 6 Dec 2026) so listing rules can
see bookings; rows are written from F10 on. /totalAmount is derived, so it is not stored."""
from datetime import date

from sqlalchemy import Date, Enum, ForeignKey, Integer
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

    customer = relationship("User")
