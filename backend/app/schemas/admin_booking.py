"""Shapes for /api/admin/bookings (F21, FR-061, #345 to #352, dialog #460)."""
from datetime import date, datetime
from typing import Literal

from app.models.enums import BookingStatus, DepositStatus, HandoverOption
from app.schemas.rules import CamelModel

BookingFilter = Literal["all", "pending", "payment", "confirmed", "active", "overdue", "disputed"]


class AdminBookingRow(CamelModel):
    booking_id: int
    outfit: str | None
    customer_name: str
    provider_name: str
    start_date: date
    end_date: date
    status: BookingStatus
    # Days past the end date while the outfit is still out (#347); 0 when not overdue.
    overdue_days: int
    paid: int | None
    deposit_status: DepositStatus | None


class AdminBookingPage(CamelModel):
    items: list[AdminBookingRow]
    total: int
    page: int
    pages: int
    counts: dict[str, int]


class HistoryStep(CamelModel):
    label: str
    at: datetime


class AdminBookingDetail(AdminBookingRow):
    customer_full_name: str
    handover_option: HandoverOption
    rental_amount: int | None
    deposit_amount: int | None
    payment_date: datetime | None
    history: list[HistoryStep]
    # Before handover only (figure 5.6 "Cancel before handover", #460).
    cancellable: bool
