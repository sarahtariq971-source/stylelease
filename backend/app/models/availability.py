"""ERD `Availability` (figure 5.4): weak entity keyed by (listing_id, slot_no).

A row with is_available = false is a date range the provider blocked (#300); both dates count.
"""
from datetime import date

from sqlalchemy import Boolean, Date, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Availability(Base):
    __tablename__ = "availability"

    listing_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("clothing_listing.listing_id", ondelete="CASCADE"), primary_key=True
    )
    slot_no: Mapped[int] = mapped_column(Integer, primary_key=True)
    start_date: Mapped[date] = mapped_column(Date)
    end_date: Mapped[date] = mapped_column(Date)
    is_available: Mapped[bool] = mapped_column(Boolean, default=False)

    listing = relationship("ClothingListing", back_populates="slots")
