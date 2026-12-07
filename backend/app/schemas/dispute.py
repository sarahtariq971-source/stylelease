"""Responses and requests for /api/admin/disputes (FR-051, FR-064, UC-09, #353 to #366, D12)."""
from pydantic import Field

from app.models.enums import BookingStatus, DamageStatus
from app.schemas.booking import BookingOut
from app.schemas.rules import CamelModel


class DisputeRow(CamelModel):
    damage_id: int
    booking_id: int
    booking_status: BookingStatus
    status: DamageStatus
    outfit: str | None
    cover_url: str | None
    description: str
    customer_name: str
    provider_name: str
    reported_by_provider: bool
    claim_amount: int
    deposit: int
    provider_amount: int | None


class DisputeOut(DisputeRow):
    booking: BookingOut


class ResolveIn(CamelModel):
    """#360, #459: the provider's share of the held deposit; the rest is refunded to the customer."""
    provider_amount: int = Field(ge=0, le=1_000_000)
    resolution: str = Field(min_length=5, max_length=2000)
