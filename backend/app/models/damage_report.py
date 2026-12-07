"""ERD `DamageReport` (figure 5.4) plus claim_amount, response and provider_amount (D12, 7 Dec 2026).
Whole rupees; the customer's refund is the deposit minus provider_amount."""
from sqlalchemy import Enum, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import DamageStatus


class DamageReport(Base):
    __tablename__ = "damage_report"

    damage_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    booking_id: Mapped[int] = mapped_column(Integer, ForeignKey("booking.booking_id"), index=True)
    reported_by: Mapped[int] = mapped_column(Integer, ForeignKey("app_user.user_id"))
    description: Mapped[str] = mapped_column(Text)
    status: Mapped[DamageStatus] = mapped_column(Enum(DamageStatus, values_callable=lambda e: [m.value for m in e]))
    resolution: Mapped[str | None] = mapped_column(Text)
    resolved_by: Mapped[int | None] = mapped_column(Integer, ForeignKey("app_user.user_id"))
    claim_amount: Mapped[int] = mapped_column(Integer)
    response: Mapped[str | None] = mapped_column(Text)
    provider_amount: Mapped[int | None] = mapped_column(Integer)

    booking = relationship("Booking", back_populates="damage_reports")
    reporter = relationship("User", foreign_keys=[reported_by])
