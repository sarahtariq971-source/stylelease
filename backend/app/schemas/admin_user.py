"""Shapes for /api/admin/users (F19, FR-059, #325, #326, #328 to #334, dialog #457)."""
from datetime import datetime
from app.models.enums import AccountStatus, ProviderType, Role
from app.schemas.rules import CamelModel


class AdminUserRow(CamelModel):
    user_id: int
    name: str
    email: str
    role: Role
    provider_type: ProviderType | None
    boutique_name: str | None
    city: str | None
    registered_date: datetime
    # Paid rentals: as the customer, or of the provider's outfits (#325 "Rentals").
    rentals: int
    account_status: AccountStatus


class AdminUserPage(CamelModel):
    items: list[AdminUserRow]
    total: int
    page: int
    pages: int


class AdminUserDetail(AdminUserRow):
    phone: str
    location: str | None
    rentals_as_customer: int
    listings: int
    reports_against: int
    live_listings: int
