"""Responses for reviews and ratings (FR-052 to FR-055, #129, #130, #241 to #260)."""
from datetime import datetime

from app.schemas.rules import CamelModel


class Rating(CamelModel):
    # None while there are no reviews yet ("New", #130).
    average: float | None
    count: int


class ReviewOut(CamelModel):
    review_id: int
    rating: int
    comment: str
    date: datetime
    # "Mahnoor S." (#129): public reviews show the first name and last initial.
    reviewer: str
    days: int
    outfit: str | None
    listing_id: int
    photo_url: str | None
