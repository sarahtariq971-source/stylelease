"""ERD `User` (figure 5.4), table app_user, plus the attributes approved on 4 Dec 2026 (D6, D8) and
`registeredDate` (D9, approved 8 Dec 2026)."""
from datetime import datetime
from decimal import Decimal

from sqlalchemy import JSON, DateTime, Enum, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import AccountStatus, ProviderType, Role


def _enum(cls: type) -> Enum:
    return Enum(cls, values_callable=lambda e: [m.value for m in e], native_enum=True)


class User(Base):
    __tablename__ = "app_user"

    user_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(254), unique=True)
    # FR-010: only the bcrypt hash is stored.
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[Role] = mapped_column(_enum(Role))
    phone: Mapped[str] = mapped_column(String(11), unique=True)
    location: Mapped[str | None] = mapped_column(String(255))
    account_status: Mapped[AccountStatus] = mapped_column(_enum(AccountStatus))

    city: Mapped[str | None] = mapped_column(String(60))
    profile_photo: Mapped[str | None] = mapped_column(String(255))
    provider_type: Mapped[ProviderType | None] = mapped_column(_enum(ProviderType))
    boutique_name: Mapped[str | None] = mapped_column(String(100))
    about: Mapped[str | None] = mapped_column(Text)
    pickup_address: Mapped[str | None] = mapped_column(String(255))
    handover_options: Mapped[list[str] | None] = mapped_column(JSON)
    latitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6))
    longitude: Mapped[Decimal | None] = mapped_column(Numeric(9, 6))
    registered_date: Mapped[datetime] = mapped_column(DateTime)

    measurements = relationship("BodyMeasurement", back_populates="user", cascade="all, delete-orphan")
