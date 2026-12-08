"""`ListingReport` (D13, approved 8 Dec 2026): a customer's report of a listing (#448, FR-063). A
report moves an Active listing to Flagged (figure 5.6 "Listing reported"); reports are kept as history."""
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ListingReport(Base):
    __tablename__ = "listing_report"

    listing_report_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    listing_id: Mapped[int] = mapped_column(Integer, ForeignKey("clothing_listing.listing_id"), index=True)
    reporter_id: Mapped[int] = mapped_column(Integer, ForeignKey("app_user.user_id"))
    reason: Mapped[str] = mapped_column(String(40))
    report_date: Mapped[datetime] = mapped_column(DateTime)
