"""ERD `ClothingListing` (figure 5.4) plus the attributes approved on 6 Dec 2026 (D5).

Money is whole rupees. rental_price is the price for 3 days (D5). occasion may hold several
occasions, comma-separated (D5). /avgRating is derived, so it is not stored.
"""
from sqlalchemy import JSON, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import ListingStatus


class ClothingListing(Base):
    __tablename__ = "clothing_listing"

    listing_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    provider_id: Mapped[int] = mapped_column(Integer, ForeignKey("app_user.user_id"), index=True)
    category: Mapped[str | None] = mapped_column(String(40))
    size: Mapped[str | None] = mapped_column(String(10))
    color: Mapped[str | None] = mapped_column(String(30))
    occasion: Mapped[str | None] = mapped_column(String(255))
    rental_price: Mapped[int | None] = mapped_column(Integer)
    security_deposit: Mapped[int | None] = mapped_column(Integer)

    name: Mapped[str | None] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(Text)
    listing_status: Mapped[ListingStatus] = mapped_column(
        Enum(ListingStatus, values_callable=lambda e: [m.value for m in e]), default=ListingStatus.DRAFT
    )
    handover_options: Mapped[list[str] | None] = mapped_column(JSON)
    delivery_fee: Mapped[int | None] = mapped_column(Integer)

    images = relationship("ListingImage", back_populates="listing", order_by="ListingImage.image_no",
                          cascade="all, delete-orphan")
    slots = relationship("Availability", back_populates="listing", order_by="Availability.start_date",
                         cascade="all, delete-orphan")
