"""ERD `ListingImage` (figure 5.4): weak entity keyed by (listing_id, image_no). The lowest
image_no is the cover photo. Files live in backend/uploads/listing (D2)."""
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class ListingImage(Base):
    __tablename__ = "listing_image"

    listing_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("clothing_listing.listing_id", ondelete="CASCADE"), primary_key=True
    )
    image_no: Mapped[int] = mapped_column(Integer, primary_key=True)
    image_path: Mapped[str] = mapped_column(String(255))
    upload_date: Mapped[datetime] = mapped_column(DateTime)

    listing = relationship("ClothingListing", back_populates="images")
