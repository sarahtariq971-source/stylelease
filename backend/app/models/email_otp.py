"""`EmailOtp` (new entity approved 4 Dec 2026): email verification codes and reset links.

Only an HMAC of the code or link token is stored, never the value sent by email.
"""
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Index, Integer, SmallInteger, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models.enums import OtpPurpose


class EmailOtp(Base):
    __tablename__ = "email_otp"
    __table_args__ = (Index("ix_email_otp_user_purpose", "user_id", "purpose"),)

    otp_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("app_user.user_id", ondelete="CASCADE")
    )
    purpose: Mapped[OtpPurpose] = mapped_column(
        Enum(OtpPurpose, values_callable=lambda e: [m.value for m in e])
    )
    code_hash: Mapped[str] = mapped_column(String(64))
    expires_at: Mapped[datetime] = mapped_column(DateTime)
    attempts: Mapped[int] = mapped_column(SmallInteger, default=0)
    send_count: Mapped[int] = mapped_column(SmallInteger, default=1)
    last_sent_at: Mapped[datetime] = mapped_column(DateTime)
    used_at: Mapped[datetime | None] = mapped_column(DateTime)
