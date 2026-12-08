"""Shapes for /api/admin/reviews ("Manage ratings and reviews", proposal Module 9, DECISIONS 8 Dec 2026)."""
from datetime import datetime

from app.schemas.rules import CamelModel


class AdminReviewRow(CamelModel):
    review_id: int
    booking_id: int
    outfit: str | None
    provider_name: str
    customer_name: str
    rating: int
    comment: str
    photo_url: str | None
    review_date: datetime


class AdminReviewPage(CamelModel):
    items: list[AdminReviewRow]
    total: int
    page: int
    pages: int
