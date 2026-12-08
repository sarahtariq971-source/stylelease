"""Field rules shared by the account forms, with the messages the designs show (#3, #20, #22, #66).

Each function returns the cleaned value or raises ValueError with the on-screen message.
"""
import re

from email_validator import EmailNotValidError, validate_email
from pydantic import BaseModel, ConfigDict, field_validator
from pydantic.alias_generators import to_camel

from app.core.passwords import password_problem

# The cities offered by the registration and profile designs (#18, #59).


class CamelModel(BaseModel):
    """JSON uses camelCase for the TypeScript frontend; Python keeps snake_case.

    validate_default: a field left out still runs its rule, so an empty form is refused, not saved.
    """
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, extra="forbid", validate_default=True)


def clean_name(value: str) -> str:
    value = " ".join(value.split())
    if len(value) < 2:
        raise ValueError("Enter your full name")
    if len(value) > 100:
        raise ValueError("Use at most 100 characters")
    return value


def clean_email(value: str) -> str:
    try:
        return validate_email(value.strip(), check_deliverability=False).normalized.lower()
    except EmailNotValidError:
        raise ValueError("Enter a valid email, like name@gmail.com") from None


def clean_phone(value: str) -> str:
    digits = re.sub(r"[\s-]", "", value)
    if not re.fullmatch(r"03\d{9}", digits):
        raise ValueError("Enter an 11-digit number starting with 03")
    return digits


def clean_city(value: str) -> str:
    # Any city may be typed (Khadija, 5 Dec 2026): letters with spaces, dots, hyphens or
    # apostrophes, 2 to 60 characters (the column size).
    city = " ".join(value.split())
    if not re.fullmatch(r"[A-Za-z][A-Za-z .'-]{1,59}", city):
        raise ValueError("Enter your city, like Wah Cantt")
    return city


def clean_password(value: str) -> str:
    problem = password_problem(value)
    if problem:
        raise ValueError(problem)
    return value


def clean_text(value: str | None, limit: int) -> str | None:
    if value is None:
        return None
    value = value.strip()
    if len(value) > limit:
        raise ValueError(f"Use at most {limit} characters")
    return value or None


class ReasonIn(CamelModel):
    """An admin's reason that is sent to the user: suspend (#457), cancel a booking (#460), remove a
    review. 5 to 500 characters."""
    reason: str

    @field_validator("reason")
    @classmethod
    def _reason(cls, value: str) -> str:
        value = clean_text(" ".join(value.split()), 500)
        if value is None or len(value) < 5:
            raise ValueError("Write a reason of at least 5 characters")
        return value
