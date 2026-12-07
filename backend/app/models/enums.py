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


class ListingStatus(StrEnum):
    # Figure 5.6, provider branch; stored in listing_status (D5, 6 Dec 2026).
    DRAFT = "DRAFT"
    ACTIVE = "ACTIVE"
    BOOKED = "BOOKED"
    FLAGGED = "FLAGGED"
    REMOVED = "REMOVED"


class BookingStatus(StrEnum):
    # Figure 5.6, customer branch (docs/DECISIONS.md, status values).
    PENDING_APPROVAL = "PENDING_APPROVAL"
    ACCEPTED = "ACCEPTED"
    PAYMENT_PENDING = "PAYMENT_PENDING"
    CONFIRMED = "CONFIRMED"
    RENTAL_ACTIVE = "RENTAL_ACTIVE"
    RETURNED = "RETURNED"
    DAMAGE_REPORTED = "DAMAGE_REPORTED"
    DISPUTE_UNDER_REVIEW = "DISPUTE_UNDER_REVIEW"
    DISPUTE_RESOLVED = "DISPUTE_RESOLVED"
    COMPLETED = "COMPLETED"
    REVIEW_SUBMITTED = "REVIEW_SUBMITTED"
    REJECTED = "REJECTED"
    CANCELLED = "CANCELLED"


class PaymentMethod(StrEnum):
    # D1, 7 Dec 2026: card (#187) or mobile wallet (#188) through the test gateway.
    CARD = "CARD"
    WALLET = "WALLET"


class DepositStatus(StrEnum):
    # D11, 7 Dec 2026.
    HELD = "HELD"
    REFUNDED = "REFUNDED"
    PARTLY_REFUNDED = "PARTLY_REFUNDED"


class PhotoType(StrEnum):
    # ConditionPhoto.photoType (figure 5.4): at handover and at return (figure 5.7).
    BEFORE = "BEFORE"
    AFTER = "AFTER"


class DamageStatus(StrEnum):
    # D12, 7 Dec 2026.
    REPORTED = "REPORTED"
    RESOLVED = "RESOLVED"
