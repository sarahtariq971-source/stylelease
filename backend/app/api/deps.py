"""Who is calling: token check, account status and role on every protected route (FR-004, SRDS 4.2)."""
from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import decode_token, password_fingerprint
from app.db.session import get_db
from app.models import User
from app.models.enums import Role
from app.services.account_service import ensure_can_sign_in


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    header = request.headers.get("Authorization", "")
    token = header[7:] if header.startswith("Bearer ") else ""
    claims = decode_token(token, "access")
    user = db.get(User, int(claims["sub"])) if claims else None
    # A changed password ends older sessions at once (#38, #39).
    if user is None or claims["fp"] != password_fingerprint(user.password_hash):
        raise ApiError(401, "NOT_AUTHENTICATED", "Please log in to continue.")
    # A suspended user's open session stops working on the next request (F3).
    ensure_can_sign_in(user)
    return user



def current_provider(user: User = Depends(current_user)) -> User:
    """FR-018, UC-02: only clothing providers manage listings."""
    if user.role != Role.CLOTHING_PROVIDER:
        raise ApiError(403, "PROVIDERS_ONLY", "Only clothing providers can manage listings.")
    return user


def current_customer(user: User = Depends(current_user)) -> User:
    """UC-07, figure 3.1: only customers request and rent outfits."""
    if user.role != Role.CUSTOMER:
        raise ApiError(403, "CUSTOMERS_ONLY", "Only customers can rent outfits.")
    return user


def current_admin(user: User = Depends(current_user)) -> User:
    """UC-09, figure 3.1: only administrators resolve disputes."""
    if user.role != Role.ADMINISTRATOR:
        raise ApiError(403, "ADMINS_ONLY", "Only administrators can do this.")
    return user
