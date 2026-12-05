"""ERD `BodyMeasurement` (figure 5.4): weak entity keyed by (user_id, measurement_no).

Clothing preferences (#51, #61) are stored as JSON in preferred_style (D7). Height is in cm,
bust, waist and hips in inches, as the designs (#52, #62) label them.
"""
from decimal import Decimal

from sqlalchemy import JSON, ForeignKey, Integer, Numeric, SmallInteger
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class BodyMeasurement(Base):
    __tablename__ = "body_measurement"

    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("app_user.user_id", ondelete="CASCADE"), primary_key=True
    )
    measurement_no: Mapped[int] = mapped_column(Integer, primary_key=True)
    height: Mapped[int | None] = mapped_column(SmallInteger)
    bust: Mapped[Decimal | None] = mapped_column(Numeric(4, 1))
    waist: Mapped[Decimal | None] = mapped_column(Numeric(4, 1))
    hips: Mapped[Decimal | None] = mapped_column(Numeric(4, 1))
    preferred_style: Mapped[dict | None] = mapped_column(JSON)

    user = relationship("User", back_populates="measurements")
