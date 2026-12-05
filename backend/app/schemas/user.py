"""Requests and responses for /api/users/me: profile, location, preferences, measurements (FR-005 to FR-008)."""
from typing import Literal

from pydantic import Field, ValidationInfo, field_validator

from app.models.enums import AccountStatus, HandoverOption, ProviderType, Role
from app.schemas.rules import CamelModel, clean_city, clean_name, clean_phone, clean_text

# Choices shown on #51 and #61. D7: stored as JSON in body_measurement.preferred_style.
OCCASIONS = ("Mehndi", "Baraat", "Valima", "Eid", "Nikkah", "Party", "Formal dinner")
STYLES = ("Lehenga", "Gharara", "Sharara", "Maxi", "Shalwar kameez", "Saree")
COLOURS = ("#a8352b", "#c9a873", "#2f6b4a", "#f3eadc", "#7a2e4a", "#1f3a5f", "#e07b39", "#111111")
SIZES = ("XS", "S", "M", "L", "XL")
BUDGETS = ("Under PKR 3,000", "PKR 3,000 – 8,000", "PKR 8,000 – 15,000", "Over PKR 15,000")

# Range checks for #52 and #62: height in cm, the rest in inches.
RANGES = {"height": (120, 200), "bust": (26, 56), "waist": (20, 50), "hips": (28, 60)}


class UserOut(CamelModel):
    user_id: int
    name: str
    email: str
    role: Role
    phone: str
    city: str | None
    location: str | None
    latitude: float | None
    longitude: float | None
    account_status: AccountStatus
    provider_type: ProviderType | None
    boutique_name: str | None
    about: str | None
    pickup_address: str | None
    handover_options: list[HandoverOption] | None
    photo_url: str | None


class ProfileUpdateIn(CamelModel):
    """Email and role are not accepted here (#59: email cannot be changed; FR-004)."""
    name: str | None = None
    phone: str | None = None
    city: str | None = None
    provider_type: ProviderType | None = None
    boutique_name: str | None = None
    about: str | None = None
    pickup_address: str | None = None
    handover_options: list[HandoverOption] | None = None

    @field_validator("name")
    @classmethod
    def _name(cls, value: str | None) -> str | None:
        return None if value is None else clean_name(value)

    @field_validator("phone")
    @classmethod
    def _phone(cls, value: str | None) -> str | None:
        return None if value is None else clean_phone(value)

    @field_validator("city")
    @classmethod
    def _city(cls, value: str | None) -> str | None:
        return None if value is None else clean_city(value)

    @field_validator("boutique_name")
    @classmethod
    def _boutique(cls, value: str | None) -> str | None:
        return clean_text(value, 100)

    @field_validator("about")
    @classmethod
    def _about(cls, value: str | None) -> str | None:
        return clean_text(value, 1000)

    @field_validator("pickup_address")
    @classmethod
    def _pickup(cls, value: str | None) -> str | None:
        return clean_text(value, 255)


class LocationIn(CamelModel):
    location: str = Field(min_length=2, max_length=255)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)

    @field_validator("location")
    @classmethod
    def _location(cls, value: str) -> str:
        return " ".join(value.split())


class Preferences(CamelModel):
    occasions: list[Literal[OCCASIONS]] = []
    styles: list[Literal[STYLES]] = []
    colours: list[Literal[COLOURS]] = []
    size: Literal[SIZES] | None = None
    budget: Literal[BUDGETS] | None = None

    @field_validator("occasions", "styles", "colours")
    @classmethod
    def _unique(cls, value: list[str]) -> list[str]:
        return list(dict.fromkeys(value))


class Measurements(CamelModel):
    """All empty means "no measurements" (#436 delete measurements)."""
    height: int | None = None
    bust: float | None = None
    waist: float | None = None
    hips: float | None = None

    @field_validator("height", "bust", "waist", "hips")
    @classmethod
    def _range(cls, value: float | None, info: ValidationInfo) -> float | None:
        if value is None:
            return None
        value = round(value, 1)
        low, high = RANGES[info.field_name]
        if value < low:
            raise ValueError(f"Looks too small. Enter a value between {low} and {high}")
        if value > high:
            raise ValueError(f"Looks too large. Enter a value between {low} and {high}")
        return value
