"""Starts a session: the refresh token as an httpOnly cookie, the access token in the body (D4)."""
from fastapi import Response

from app.core.config import get_settings
from app.core.security import create_access_token, create_refresh_token, decode_token, refresh_lifetime
from app.models import User
from app.schemas.auth import SessionOut
from app.services.profile_service import to_out

COOKIE = "sl_refresh"
# Sent only to the API (never readable by page scripts); /users/me/password needs it too.
COOKIE_PATH = "/api"


def start_session(response: Response, user: User, remember: bool) -> SessionOut:
    response.set_cookie(
        COOKIE, create_refresh_token(user.user_id, user.password_hash, remember),
        # "Keep me logged in" survives closing the browser; otherwise it is a browser-session cookie.
        max_age=int(refresh_lifetime(remember).total_seconds()) if remember else None,
        httponly=True, secure=get_settings().cookie_secure, samesite="lax", path=COOKIE_PATH,
    )
    response.headers["Cache-Control"] = "no-store"
    token = create_access_token(user.user_id, user.role, user.password_hash)
    return SessionOut(access_token=token, remember=remember, user=to_out(user))


def remembered(refresh_cookie: str | None) -> bool:
    claims = decode_token(refresh_cookie or "", "refresh")
    return bool(claims and claims.get("rem"))
