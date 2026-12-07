"""ERD `Payment` (figure 5.4): one successful payment of rent (with any delivery fee) and the
refundable deposit for a booking (D11, 7 Dec 2026). Card and wallet numbers are never stored."""
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import DepositStatus, PaymentMethod


def _enum(cls: type) -> Enum:
    return Enum(cls, values_callable=lambda e: [m.value for m in e])


class Payment(Base):
    __tablename__ = "payment"

    payment_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    booking_id: Mapped[int] = mapped_column(Integer, ForeignKey("booking.booking_id"), unique=True)
    payment_method: Mapped[PaymentMethod] = mapped_column(_enum(PaymentMethod))
    payment_date: Mapped[datetime] = mapped_column(DateTime)
    rental_amount: Mapped[int] = mapped_column(Integer)
    deposit_amount: Mapped[int] = mapped_column(Integer)
    deposit_status: Mapped[DepositStatus] = mapped_column(_enum(DepositStatus))

    booking = relationship("Booking", back_populates="payment")
