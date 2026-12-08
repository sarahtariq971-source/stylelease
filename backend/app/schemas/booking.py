"""Requests and responses for /api/bookings (FR-041 to FR-044, FR-047, UC-07). Rental length and
the delivery address: DECISIONS 7 Dec 2026."""
from datetime import date, datetime
from typing import Literal

from pydantic import Field, field_validator

from app.models.enums import BookingStatus, DamageStatus, DepositStatus, HandoverOption, PaymentMethod, PhotoType
from app.schemas.review import ReviewOut
from app.schemas.rules import CamelModel, clean_text

RENTAL_DAYS = (3, 5, 7)


class BookingRequestIn(CamelModel):
    listing_id: int
    start_date: date
    days: Literal[RENTAL_DAYS]
    handover_option: HandoverOption
    customer_note: str | None = None

    @field_validator("customer_note")
    @classmethod
    def _note(cls, value: str | None) -> str | None:
        return clean_text(value, 500)


class ReasonIn(CamelModel):
    """#451 reject reason (shared with the customer) and #442/#443 cancel reason; both optional."""
    reason: str | None = None

    @field_validator("reason")
    @classmethod
    def _reason(cls, value: str | None) -> str | None:
        return clean_text(value, 255)


class BookingListing(CamelModel):
    listing_id: int
    name: str | None
    size: str | None
    cover_url: str | None
    provider_id: int
    provider_name: str
    provider_city: str | None


class BookingCustomer(CamelModel):
    user_id: int
    # "Ayesha K." (#307): the provider sees who asked without the full surname.
    short_name: str
    city: str | None
    completed_rentals: int


class Amounts(CamelModel):
    """Whole rupees. Rent = 3-day price ÷ 3 × days, rounded (DECISIONS 7 Dec 2026)."""
    rent: int
    delivery_fee: int
    deposit: int
    total: int


class PaymentOut(CamelModel):
    method: PaymentMethod
    date: datetime
    rental_amount: int
    deposit_amount: int
    deposit_status: DepositStatus


class PhotoOut(CamelModel):
    photo_no: int
    type: PhotoType
    upload_date: datetime


class DamageOut(CamelModel):
    damage_id: int
    # Which side reported it, so each screen can say "you" or "the provider".
    reported_by_provider: bool
    description: str
    claim_amount: int
    response: str | None
    status: DamageStatus
    resolution: str | None
    provider_amount: int | None


class BookingOut(CamelModel):
    booking_id: int
    status: BookingStatus
    listing: BookingListing
    customer: BookingCustomer
    start_date: date
    end_date: date
    days: int
    handover_option: HandoverOption
    amounts: Amounts
    customer_note: str | None
    reject_reason: str | None
    cancel_reason: str | None
    # Delivery goes to the customer's profile address (DECISIONS 7 Dec 2026). The provider sees it,
    # and the customer sees the pickup address, only once the booking is paid for.
    delivery_address: str | None
    pickup_address: str | None
    # The other side's phone, shared once the booking is paid for (#209 "Contact").
    contact_phone: str | None
    payment: PaymentOut | None
    photos: list[PhotoOut]
    damage: DamageOut | None
    # F16: the customer's review once posted (#245).
    review: ReviewOut | None


class BookingListOut(CamelModel):
    items: list[BookingOut]
    counts: dict[str, int]


TabName = Literal["new", "handover", "out", "returns"]
CustomerTab = Literal["active", "requests", "history", "cancelled"]


class ChargeIn(CamelModel):
    """Sent to the test gateway only. Numbers are checked and forgotten (SRDS 4.2 item 7)."""
    method: PaymentMethod
    number: str = Field(max_length=25)
    expiry: str | None = Field(default=None, pattern=r"^(0[1-9]|1[0-2])\s?/\s?\d{2}$")
    cvc: str | None = Field(default=None, pattern=r"^\d{3,4}$")


class ReceiptIn(CamelModel):
    receipt: str = Field(max_length=2000)


class DamageIn(CamelModel):
    """#311 provider report at the return check, #446 either side during the rental (FR-050)."""
    description: str = Field(min_length=10, max_length=2000)
    claim_amount: int = Field(default=0, ge=0, le=1_000_000)


class ResponseIn(CamelModel):
    """#447 the other side's answer to a damage report (D12)."""
    response: str = Field(min_length=5, max_length=2000)
