"""Requests and responses for /api/auth (FR-001 to FR-003, FR-009, D3, D4)."""
from typing import Literal

from pydantic import field_validator

from app.models.enums import ProviderType
from app.schemas.rules import (
    CamelModel, clean_city, clean_email, clean_name, clean_password, clean_phone, clean_text,
)
from app.schemas.user import UserOut


class RegisterIn(CamelModel):
    # FR-002: only these two roles can sign up; administrators are created by the seed script.
    role: Literal["CUSTOMER", "CLOTHING_PROVIDER"]
    name: str = ""
    email: str = ""
    phone: str = ""
    city: str = ""
    password: str = ""
    accept_terms: bool = False
    # D6: providers say whether they lend as an individual or a boutique (#19); checked in the service.
    provider_type: ProviderType | None = None
    boutique_name: str | None = None

    @field_validator("name")
    @classmethod
    def _name(cls, value: str) -> str:
        return clean_name(value)

    @field_validator("email")
    @classmethod
    def _email(cls, value: str) -> str:
        return clean_email(value)

    @field_validator("phone")
    @classmethod
    def _phone(cls, value: str) -> str:
        return clean_phone(value)

    @field_validator("city")
    @classmethod
    def _city(cls, value: str) -> str:
        return clean_city(value)

    @field_validator("password")
    @classmethod
    def _password(cls, value: str) -> str:
        return clean_password(value)

    @field_validator("boutique_name")
    @classmethod
    def _boutique(cls, value: str | None) -> str | None:
        return clean_text(value, 100)

    @field_validator("accept_terms")
    @classmethod
    def _terms(cls, value: bool) -> bool:
        if not value:
            raise ValueError("You must accept the terms to continue")
        return value


class EmailIn(CamelModel):
    email: str

    @field_validator("email")
    @classmethod
    def _email(cls, value: str) -> str:
        return clean_email(value)


class VerifyEmailIn(EmailIn):
    code: str

    @field_validator("code")
    @classmethod
    def _code(cls, value: str) -> str:
        value = value.strip()
        if not (len(value) == 6 and value.isdigit()):
            raise ValueError("Enter the 6-digit code from the email")
        return value


class LoginIn(CamelModel):
    email: str
    password: str
    remember: bool = False

    @field_validator("email")
    @classmethod
    def _email(cls, value: str) -> str:
        return value.strip().lower()


class ResetPasswordIn(CamelModel):
    token: str
    password: str

    @field_validator("password")
    @classmethod
    def _password(cls, value: str) -> str:
        return clean_password(value)


class ChangePasswordIn(CamelModel):
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def _password(cls, value: str) -> str:
        return clean_password(value)


class SessionOut(CamelModel):
    access_token: str
    # D4: with "Keep me logged in" the frontend does not log out after 30 idle minutes.
    remember: bool
    user: UserOut


class ResendOut(CamelModel):
    retry_after: int


class MessageOut(CamelModel):
    detail: str
