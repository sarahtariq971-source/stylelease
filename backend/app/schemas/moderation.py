"""Shapes for listing reports (#448) and admin listing moderation (F20, FR-063, #335 to #344, #458)."""
from datetime import date, datetime
from typing import Literal

from pydantic import field_validator

from app.models.enums import ListingStatus
from app.schemas.review import Rating
from app.schemas.rules import CamelModel, clean_text

REASONS = ("Photos are misleading", "Wrong size or details", "Inappropriate content", "Duplicate or fake listing")


class ReportIn(CamelModel):
    reason: Literal[REASONS]


class AdminListingRow(CamelModel):
    listing_id: int
    name: str | None
    cover_url: str | None
    provider_name: str
    category: str | None
    status: ListingStatus
    rental_price: int | None
    # Paid rentals of this outfit (#336 "Bookings").
    bookings: int
    report_count: int
    latest_reason: str | None


class AdminListingPage(CamelModel):
    items: list[AdminListingRow]
    total: int
    page: int
    pages: int


class ListingCounts(CamelModel):
    reported: int
    all: int
    removed: int


class ReportOut(CamelModel):
    reason: str
    report_date: datetime


class AdminListingDetail(AdminListingRow):
    # D9: a listing's created day is its first photo's upload date.
    listed_date: date | None
    completed_rentals: int
    rating: Rating
    photos: list[str]
    reports: list[ReportOut]
    # Bookings not yet handed over; removing the listing cancels and refunds them (#458).
    future_bookings: int


class NoteIn(CamelModel):
    """The admin's note to the provider (#337, #338). Required to ask for a fix or to remove."""
    note: str | None = None

    @field_validator("note")
    @classmethod
    def _note(cls, value: str | None) -> str | None:
        return clean_text(" ".join(value.split()) if value else value, 1000)
