"""Stored status and type values (docs/DECISIONS.md, figure 5.6)."""
from enum import StrEnum


class Role(StrEnum):
    CUSTOMER = "CUSTOMER"
    CLOTHING_PROVIDER = "CLOTHING_PROVIDER"
    ADMINISTRATOR = "ADMINISTRATOR"


class AccountStatus(StrEnum):
    # PENDING_VERIFICATION added by the approved SRDS change of 4 Dec 2026 (D3).
    PENDING_VERIFICATION = "PENDING_VERIFICATION"
    ACTIVE = "ACTIVE"
    SUSPENDED = "SUSPENDED"


class ProviderType(StrEnum):
    INDIVIDUAL = "INDIVIDUAL"
    BOUTIQUE = "BOUTIQUE"


class OtpPurpose(StrEnum):
    VERIFY_EMAIL = "VERIFY_EMAIL"
    RESET_PASSWORD = "RESET_PASSWORD"


class HandoverOption(StrEnum):
    PICKUP = "PICKUP"
    DELIVERY = "DELIVERY"
