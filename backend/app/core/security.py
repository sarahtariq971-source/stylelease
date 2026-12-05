"""JWT access and refresh tokens and keyed hashes for emailed codes (FR-003, SRDS 4.2).

Each token carries a fingerprint of the password hash, so changing or resetting the password
ends every other session at once (#38, #39: "we logged you out of other devices").
"""
import hashlib
import hmac
import secrets
from datetime import UTC, datetime, timedelta

import jwt

from app.core.config import get_settings

ALGORITHM = "HS256"


def utcnow() -> datetime:
    # MySQL DATETIME has no time zone; all stored times are naive UTC.
    return datetime.now(UTC).replace(tzinfo=None)


def keyed_hash(value: str) -> str:
    """HMAC-SHA256 of an emailed code or link token; only this is stored (email_otp.code_hash)."""
    key = get_settings().jwt_secret.encode()
    return hmac.new(key, value.encode(), hashlib.sha256).hexdigest()


def password_fingerprint(password_hash: str) -> str:
    return keyed_hash(password_hash)[:16]


def new_otp_code() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def new_link_token() -> str:
    return secrets.token_urlsafe(32)


def _encode(claims: dict, lifetime: timedelta) -> str:
    now = datetime.now(UTC)
    payload = {**claims, "iat": now, "exp": now + lifetime}
    return jwt.encode(payload, get_settings().jwt_secret, algorithm=ALGORITHM)


def create_access_token(user_id: int, role: str, password_hash: str) -> str:
    claims = {"sub": str(user_id), "role": role, "fp": password_fingerprint(password_hash), "typ": "access"}
    return _encode(claims, timedelta(minutes=get_settings().access_token_minutes))


def refresh_lifetime(remember: bool) -> timedelta:
    # D4: "Keep me logged in" lasts 30 days; otherwise the session ends after 30 idle minutes.
    s = get_settings()
    return timedelta(days=s.remember_me_days) if remember else timedelta(minutes=s.session_idle_minutes)


def create_refresh_token(user_id: int, password_hash: str, remember: bool) -> str:
    claims = {"sub": str(user_id), "fp": password_fingerprint(password_hash), "rem": remember, "typ": "refresh"}
    return _encode(claims, refresh_lifetime(remember))


def decode_token(token: str, expected_type: str) -> dict | None:
    """Returns the claims, or None when the token is missing, expired, forged or of another type."""
    try:
        claims = jwt.decode(token, get_settings().jwt_secret, algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        return None
    return claims if claims.get("typ") == expected_type else None
