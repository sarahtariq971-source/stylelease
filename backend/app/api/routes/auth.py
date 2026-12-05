"""/api/auth: register, verify email, log in, refresh, log out, forgot and reset password (UC-01, D3, D4).

The access token is returned in the body and kept in memory by the frontend; the refresh token
is an httpOnly cookie sent only to /api, so page scripts can never read it.
"""
from fastapi import APIRouter, Cookie, Depends, Response
from sqlalchemy.orm import Session

from app.api.session import COOKIE, COOKIE_PATH, start_session
from app.db.session import get_db
from app.schemas.auth import (
    EmailIn, LoginIn, MessageOut, RegisterIn, ResendOut, ResetPasswordIn, SessionOut, VerifyEmailIn,
)
from app.services import account_service, otp_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", status_code=201, response_model=ResendOut)
def register(data: RegisterIn, db: Session = Depends(get_db)) -> ResendOut:
    account_service.register(db, data)
    return ResendOut(retry_after=otp_service.RESEND_SECONDS)


@router.post("/verify-email", response_model=SessionOut)
def verify_email(data: VerifyEmailIn, response: Response, db: Session = Depends(get_db)) -> SessionOut:
    user = account_service.verify_email(db, data.email, data.code)
    return start_session(response, user, remember=False)


@router.post("/resend-code", response_model=ResendOut)
def resend_code(data: EmailIn, db: Session = Depends(get_db)) -> ResendOut:
    return ResendOut(retry_after=account_service.resend_code(db, data.email))


@router.post("/login", response_model=SessionOut)
def login(data: LoginIn, response: Response, db: Session = Depends(get_db)) -> SessionOut:
    user = account_service.login(db, data.email, data.password)
    return start_session(response, user, data.remember)


@router.post("/refresh", response_model=SessionOut)
def refresh(response: Response, sl_refresh: str | None = Cookie(default=None),
            db: Session = Depends(get_db)) -> SessionOut:
    user, remember = account_service.user_from_refresh(db, sl_refresh)
    return start_session(response, user, remember)


@router.post("/logout", response_model=MessageOut)
def logout(response: Response) -> MessageOut:
    response.delete_cookie(COOKIE, path=COOKIE_PATH)
    return MessageOut(detail="You have logged out safely.")


@router.post("/forgot-password", response_model=MessageOut)
def forgot_password(data: EmailIn, db: Session = Depends(get_db)) -> MessageOut:
    account_service.forgot_password(db, data.email)
    return MessageOut(detail=f"If an account exists for {data.email}, a reset link is on its way. "
                             "It works for 30 minutes.")


@router.post("/reset-password", response_model=MessageOut)
def reset_password(data: ResetPasswordIn, response: Response, db: Session = Depends(get_db)) -> MessageOut:
    account_service.reset_password(db, data.token, data.password)
    response.delete_cookie(COOKIE, path=COOKIE_PATH)
    return MessageOut(detail="Password updated. For your safety we logged you out of other devices.")
