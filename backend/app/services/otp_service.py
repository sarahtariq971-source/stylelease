"""Email verification codes and password reset links, stored hashed in email_otp (D3).

Codes: six digits, 10 minutes, 5 wrong tries, resend after 60 seconds, at most 5 sends an hour.
Reset links: single-use, 30 minutes. One row per user and purpose is reused for each new send.
"""
import hmac
from datetime import timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import keyed_hash, new_link_token, new_otp_code, utcnow
from app.models import EmailOtp, User
from app.models.enums import OtpPurpose

CODE_MINUTES = 10
MAX_ATTEMPTS = 5
RESEND_SECONDS = 60
MAX_SENDS_PER_HOUR = 5
RESET_MINUTES = 30


def _row(db: Session, user_id: int, purpose: OtpPurpose) -> EmailOtp | None:
    return db.scalar(select(EmailOtp).where(EmailOtp.user_id == user_id, EmailOtp.purpose == purpose))


def seconds_until_resend(row: EmailOtp | None) -> int:
    if row is None:
        return 0
    waited = (utcnow() - row.last_sent_at).total_seconds()
    return max(0, int(RESEND_SECONDS - waited))


def _store(db: Session, user: User, purpose: OtpPurpose, secret: str, minutes: int) -> EmailOtp:
    """Saves a new hashed secret, enforcing the resend wait and the hourly limit."""
    now = utcnow()
    row = _row(db, user.user_id, purpose)
    if row is None:
        row = EmailOtp(user_id=user.user_id, purpose=purpose, send_count=0)
        db.add(row)
    else:
        wait = seconds_until_resend(row)
        if wait:
            raise ApiError(429, "RESEND_TOO_SOON", f"Please wait {wait} seconds before asking again.",
                           extra={"retryAfter": wait})
        if now - row.last_sent_at > timedelta(hours=1):
            row.send_count = 0
        if row.send_count >= MAX_SENDS_PER_HOUR:
            raise ApiError(429, "TOO_MANY_SENDS", "Too many emails were sent. Please try again in an hour.",
                           extra={"retryAfter": 3600})
    row.code_hash = keyed_hash(secret)
    row.expires_at = now + timedelta(minutes=minutes)
    row.attempts = 0
    row.send_count += 1
    row.last_sent_at = now
    row.used_at = None
    db.flush()
    return row


def issue_verification_code(db: Session, user: User) -> str:
    code = new_otp_code()
    _store(db, user, OtpPurpose.VERIFY_EMAIL, code, CODE_MINUTES)
    return code


def check_verification_code(db: Session, user: User, code: str) -> None:
    """Raises with the message #24 shows; marks the code used when it matches."""
    row = _row(db, user.user_id, OtpPurpose.VERIFY_EMAIL)
    if row is None or row.used_at is not None:
        raise ApiError(400, "CODE_EXPIRED", "This code has expired. Send a new code to continue.")
    if row.attempts >= MAX_ATTEMPTS:
        raise ApiError(400, "TOO_MANY_ATTEMPTS", "Too many wrong codes. Send a new code to continue.")
    if utcnow() > row.expires_at:
        raise ApiError(400, "CODE_EXPIRED", "This code has expired. Send a new code to continue.")
    if not hmac.compare_digest(row.code_hash, keyed_hash(code)):
        row.attempts += 1
        db.commit()
        left = MAX_ATTEMPTS - row.attempts
        if left == 0:
            raise ApiError(400, "TOO_MANY_ATTEMPTS", "Too many wrong codes. Send a new code to continue.")
        raise ApiError(400, "INVALID_CODE", f"That code is not right. {left} {'try' if left == 1 else 'tries'} left.",
                       extra={"attemptsLeft": left})
    row.used_at = utcnow()


def issue_reset_token(db: Session, user: User) -> str | None:
    """Returns a new link token, or None while the 60-second or hourly limit applies (#34 stays neutral)."""
    token = new_link_token()
    try:
        _store(db, user, OtpPurpose.RESET_PASSWORD, token, RESET_MINUTES)
    except ApiError:
        return None
    return token


def consume_reset_token(db: Session, token: str) -> User:
    """#37: a link that is unknown, used or older than 30 minutes is refused."""
    row = db.scalar(select(EmailOtp).where(
        EmailOtp.purpose == OtpPurpose.RESET_PASSWORD, EmailOtp.code_hash == keyed_hash(token)))
    if row is None or row.used_at is not None or utcnow() > row.expires_at:
        raise ApiError(400, "LINK_EXPIRED", "This link expired or was already used. Reset links work once, for 30 minutes.")
    row.used_at = utcnow()
    return db.get(User, row.user_id)
