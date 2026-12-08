"""Registration, email verification, login and passwords (FR-001 to FR-003, FR-009, FR-010, UC-01).

Follows figures 5.5.1 (register) and 5.5.2 (login). Account status changes only along
PENDING_VERIFICATION -> ACTIVE <-> SUSPENDED (figure 5.6 plus the approved D3 change).
"""
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.errors import ApiError
from app.core.passwords import hash_password, verify_password
from app.core.security import decode_token, password_fingerprint, utcnow
from app.models import User
from app.models.enums import AccountStatus, ProviderType, Role
from app.schemas.auth import RegisterIn
from app.services import email_service, login_guard, otp_service

_ALLOWED = {
    AccountStatus.PENDING_VERIFICATION: {AccountStatus.ACTIVE},
    AccountStatus.ACTIVE: {AccountStatus.SUSPENDED},
    AccountStatus.SUSPENDED: {AccountStatus.ACTIVE},
}
# Compared against when the email is unknown, so a wrong email takes as long as a wrong password.
_DUMMY_HASH = hash_password("timing-equaliser-0")


def change_status(user: User, new_status: AccountStatus) -> None:
    if new_status not in _ALLOWED[user.account_status]:
        raise ApiError(409, "INVALID_STATUS_CHANGE", "This account status change is not allowed.")
    user.account_status = new_status


def find_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == email))


def check_unique(db: Session, email: str | None, phone: str | None, exclude_id: int | None = None) -> None:
    """#21: email and mobile number are unique (phone unique since 4 Dec 2026)."""
    if email is not None:
        found = db.scalar(select(User.user_id).where(User.email == email))
        if found is not None and found != exclude_id:
            raise ApiError(409, "EMAIL_TAKEN", f"An account with {email} already exists.",
                           fields={"email": "This email is already registered"})
    if phone is not None:
        found = db.scalar(select(User.user_id).where(User.phone == phone))
        if found is not None and found != exclude_id:
            raise ApiError(409, "PHONE_TAKEN", "An account with this mobile number already exists.",
                           fields={"phone": "This number is already registered"})


def register(db: Session, data: RegisterIn) -> User:
    """UC-01 steps 1 to 5: saves a PENDING_VERIFICATION account and emails its code (#24)."""
    email_service.ensure_configured()
    if data.role == Role.CLOTHING_PROVIDER:
        if data.provider_type is None:
            raise ApiError(422, "VALIDATION_ERROR", "Please fix the 1 highlighted field.",
                           fields={"providerType": "Choose individual or boutique"})
        if data.provider_type == ProviderType.BOUTIQUE and not data.boutique_name:
            raise ApiError(422, "VALIDATION_ERROR", "Please fix the 1 highlighted field.",
                           fields={"boutiqueName": "Enter your boutique name"})
    is_provider = data.role == Role.CLOTHING_PROVIDER
    check_unique(db, data.email, data.phone)
    user = User(
        name=data.name, email=data.email, phone=data.phone, city=data.city,
        password_hash=hash_password(data.password),  # FR-010
        role=Role(data.role), account_status=AccountStatus.PENDING_VERIFICATION, registered_date=utcnow(),
        provider_type=data.provider_type if is_provider else None,
        boutique_name=data.boutique_name if is_provider and data.provider_type == ProviderType.BOUTIQUE else None,
    )
    db.add(user)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        check_unique(db, data.email, data.phone)
        raise
    code = otp_service.issue_verification_code(db, user)
    # Sent before commit: if the email fails, the account is not saved and the user can try again.
    email_service.send_verification_code(user.email, user.name, code, otp_service.CODE_MINUTES)
    db.commit()
    return user


def resend_code(db: Session, email: str) -> int:
    user = find_by_email(db, email)
    if user is not None and user.account_status == AccountStatus.PENDING_VERIFICATION:
        email_service.ensure_configured()
        code = otp_service.issue_verification_code(db, user)
        email_service.send_verification_code(user.email, user.name, code, otp_service.CODE_MINUTES)
        db.commit()
    return otp_service.RESEND_SECONDS


def verify_email(db: Session, email: str, code: str) -> User:
    user = find_by_email(db, email)
    if user is None:
        raise ApiError(400, "INVALID_CODE", "That code is not right.")
    if user.account_status != AccountStatus.PENDING_VERIFICATION:
        raise ApiError(409, "ALREADY_VERIFIED", "This email is already confirmed. Log in to continue.")
    otp_service.check_verification_code(db, user, code)
    change_status(user, AccountStatus.ACTIVE)
    db.commit()
    return user


def login(db: Session, email: str, password: str) -> User:
    """Figure 5.5.2: check the lock, the password, then the account status (#4, #5, #6)."""
    locked = login_guard.seconds_locked(email)
    if locked:
        raise ApiError(429, "ACCOUNT_LOCKED", "Too many failed attempts.", extra={"retryAfter": locked})
    user = find_by_email(db, email)
    if not verify_password(password, user.password_hash if user else _DUMMY_HASH) or user is None:
        left = login_guard.record_failure(email)
        if left == 0:
            raise ApiError(429, "ACCOUNT_LOCKED", "Too many failed attempts.",
                           extra={"retryAfter": login_guard.LOCK_SECONDS})
        raise ApiError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.", extra={"attemptsLeft": left})
    login_guard.clear(email)
    ensure_can_sign_in(user)
    return user


def ensure_can_sign_in(user: User) -> None:
    if user.account_status == AccountStatus.SUSPENDED:
        raise ApiError(403, "ACCOUNT_SUSPENDED",
                       "This account is suspended by the admin team. Contact support@stylelease.pk to appeal.")
    if user.account_status == AccountStatus.PENDING_VERIFICATION:
        raise ApiError(403, "EMAIL_NOT_VERIFIED", "Please confirm your email before logging in.")


def user_from_refresh(db: Session, token: str | None) -> tuple[User, bool]:
    claims = decode_token(token or "", "refresh")
    user = db.get(User, int(claims["sub"])) if claims else None
    if user is None or claims["fp"] != password_fingerprint(user.password_hash):
        raise ApiError(401, "SESSION_EXPIRED", "Your session expired. Please log in again.")
    ensure_can_sign_in(user)
    return user, bool(claims.get("rem"))


def change_password(db: Session, user: User, current: str, new: str) -> None:
    """#39, #40: the current password is checked first; other sessions end (new fingerprint)."""
    if not verify_password(current, user.password_hash):
        raise ApiError(400, "WRONG_PASSWORD", "Current password is incorrect",
                       fields={"currentPassword": "Current password is incorrect"})
    user.password_hash = hash_password(new)
    db.commit()


def forgot_password(db: Session, email: str) -> None:
    """#34: the reply is the same whether or not the email is registered."""
    email_service.ensure_configured()
    user = find_by_email(db, email)
    if user is None or user.account_status == AccountStatus.SUSPENDED:
        return
    token = otp_service.issue_reset_token(db, user)
    if token is None:
        return
    link = f"{get_settings().frontend_origin}/reset-password?token={token}"
    email_service.send_reset_link(user.email, user.name, link, otp_service.RESET_MINUTES)
    db.commit()


def reset_password(db: Session, token: str, password: str) -> None:
    user = otp_service.consume_reset_token(db, token)
    user.password_hash = hash_password(password)
    db.commit()
    login_guard.clear(user.email)
