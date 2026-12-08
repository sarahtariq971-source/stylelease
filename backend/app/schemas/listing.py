"""Requests and responses for /api/listings (FR-011 to FR-018). Choice lists: DECISIONS 6 Dec 2026."""
from datetime import date
from typing import Literal

from pydantic import field_validator

from app.models.enums import BookingStatus, HandoverOption, ListingStatus
from app.schemas.review import Rating
from app.schemas.rules import CamelModel, clean_text

CATEGORIES = ("Lehenga", "Gharara", "Sharara", "Saree", "Maxi", "Anarkali", "Formal suit", "Kurta set",
              "Casual dress", "Other")
SIZES = ("XS", "S", "M", "L", "XL")
OCCASIONS = ("Mehndi", "Dholki", "Nikkah", "Baraat", "Valima", "Eid", "Party", "Formal", "Casual")

MAX_PRICE = 1_000_000


def _whole_rupees(value: int | None, low: int) -> int | None:
    # Money is whole rupees (CONVENTIONS); a price of 0 or below is refused (#283).
    if value is not None and not low <= value <= MAX_PRICE:
        raise ValueError(f"Enter an amount from {low} to {MAX_PRICE:,} rupees")
    return value


class ListingIn(CamelModel):
    """Every field may be left empty while the listing is a draft; publishing checks completeness."""
    name: str | None = None
    description: str | None = None
    category: Literal[CATEGORIES] | None = None
    size: Literal[SIZES] | None = None
    color: str | None = None
    occasions: list[Literal[OCCASIONS]] | None = None
    rental_price: int | None = None
    security_deposit: int | None = None
    handover_options: list[HandoverOption] | None = None
    delivery_fee: int | None = None

    @field_validator("color")
    @classmethod
    def _color(cls, value: str | None) -> str | None:
        # Colour is typed freely by the provider (DECISIONS 8 Dec 2026); column is VARCHAR(30).
        value = clean_text(" ".join(value.split()) if value else value, 30)
        if value is not None and len(value) < 2:
            raise ValueError("Use at least 2 characters")
        return value

    @field_validator("name")
    @classmethod
    def _name(cls, value: str | None) -> str | None:
        value = clean_text(" ".join(value.split()) if value else value, 100)
        if value is not None and len(value) < 3:
            raise ValueError("Use at least 3 characters")
        return value

    @field_validator("description")
    @classmethod
    def _description(cls, value: str | None) -> str | None:
        return clean_text(value, 2000)

    @field_validator("rental_price", "security_deposit")
    @classmethod
    def _price(cls, value: int | None) -> int | None:
        return _whole_rupees(value, 1)

    @field_validator("delivery_fee")
    @classmethod
    def _fee(cls, value: int | None) -> int | None:
        return _whole_rupees(value, 0)

    @field_validator("occasions", "handover_options")
    @classmethod
    def _unique(cls, value: list | None) -> list | None:
        return None if value is None else list(dict.fromkeys(value))

    @field_validator("handover_options")
    @classmethod
    def _one_handover(cls, value: list | None) -> list | None:
        # A listing offers pickup or delivery, not both (DECISIONS 8 Dec 2026).
        if value is not None and len(value) > 1:
            raise ValueError("Choose either pickup or delivery")
        return value


class RestoreIn(CamelModel):
    # #271 undo: back to the status the listing had before it was removed.
    status: Literal[ListingStatus.DRAFT, ListingStatus.ACTIVE, ListingStatus.FLAGGED]


class ImageOut(CamelModel):
    image_no: int
    url: str


class DateRange(CamelModel):
    start_date: date
    end_date: date


class ListingOut(CamelModel):
    listing_id: int
    status: ListingStatus
    name: str | None
    description: str | None
    category: str | None
    size: str | None
    color: str | None
    occasions: list[str]
    rental_price: int | None
    security_deposit: int | None
    handover_options: list[HandoverOption]
    delivery_fee: int | None
    images: list[ImageOut]
    # Figure 5.5.3 "Missing Information": what still blocks publishing (#284).
    missing: list[str]
    next_booking: DateRange | None
    # #287: true while a booking is accepted, paid for or in progress.
    has_active_booking: bool
    # #267 Rating column: the average of this outfit's reviews (FR-055).
    rating: Rating


class ListingCounts(CamelModel):
    all: int
    active: int
    drafts: int
    flagged: int
    removed: int


class ProviderListingsOut(CamelModel):
    items: list[ListingOut]
    counts: ListingCounts


class BlockedSlot(DateRange):
    slot_no: int


class CalendarBooking(DateRange):
    booking_id: int
    status: BookingStatus
    customer_name: str


class AvailabilityOut(CamelModel):
    blocked: list[BlockedSlot]
    bookings: list[CalendarBooking]


class AvailabilityIn(CamelModel):
    """The full set of blocked ranges (#300): blocking adds one, unblocking leaves one out."""
    blocked: list[DateRange]
