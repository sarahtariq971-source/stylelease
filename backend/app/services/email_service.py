"""Account emails through Gmail SMTP (D3): the verification code and the password reset link.

Credentials come only from backend/.env. A failed send raises an ApiError so the caller can
roll back; nothing pretends an email went out when it did not.
"""
import logging
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr

from app.core.config import get_settings
from app.core.errors import ApiError

log = logging.getLogger(__name__)


def ensure_configured() -> None:
    if not get_settings().email_configured:
        raise ApiError(
            503, "EMAIL_NOT_CONFIGURED",
            "Email is not set up on the server yet. Add SMTP_USER and SMTP_PASSWORD to backend/.env.",
        )


def _send(to: str, subject: str, text: str) -> None:
    s = get_settings()
    ensure_configured()
    msg = EmailMessage()
    msg["From"] = formataddr((s.smtp_from_name, s.smtp_user))
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(text)
    step = "connect"
    try:
        with smtplib.SMTP(s.smtp_host, s.smtp_port, timeout=20) as smtp:
            if s.smtp_starttls:
                step = "starttls"
                smtp.starttls(context=ssl.create_default_context())
            step = "login"
            smtp.login(s.smtp_user, s.smtp_password)
            step = "send"
            smtp.send_message(msg)
    except (smtplib.SMTPException, OSError) as exc:
        # Log the step and failure type only; the message may contain the recipient or server reply.
        log.error("Email send failed at %s: %s", step, type(exc).__name__)
        raise ApiError(503, "EMAIL_SEND_FAILED", "We couldn't send the email. Please try again in a minute.") from exc


def send_verification_code(to: str, name: str, code: str, minutes: int) -> None:
    _send(to, "Your StyleLease verification code", (
        f"Hello {name},\n\n"
        f"Your StyleLease verification code is {code}.\n"
        f"It works for {minutes} minutes. Enter it on the verification page to activate your account.\n\n"
        "If you did not create a StyleLease account, you can ignore this email.\n\n"
        "StyleLease"
    ))


def send_reset_link(to: str, name: str, link: str, minutes: int) -> None:
    _send(to, "Reset your StyleLease password", (
        f"Hello {name},\n\n"
        "We received a request to reset your StyleLease password. Open this link to choose a new one:\n\n"
        f"{link}\n\n"
        f"The link works once, for {minutes} minutes.\n"
        "If you did not ask for this, you can ignore this email; your password stays the same.\n\n"
        "StyleLease"
    ))
