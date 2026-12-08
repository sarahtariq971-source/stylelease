"""/api/admin/users: accounts for administrators (F19, FR-059, UC-09). Administrators only; an
administrator cannot suspend their own or another admin's account."""
from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.api.deps import current_admin
from app.db.session import get_db
from app.models import User
from app.models.enums import AccountStatus, Role
from app.schemas.admin_user import AdminUserDetail, AdminUserPage
from app.schemas.rules import ReasonIn
from app.services import admin_user_service as svc

router = APIRouter(prefix="/admin/users", tags=["admin"])


@router.get("", response_model=AdminUserPage)
def list_users(q: str | None = Query(None, max_length=100), role: Role | None = None,
               status: AccountStatus | None = None, page: int = Query(1, ge=1),
               admin: User = Depends(current_admin), db: Session = Depends(get_db)) -> AdminUserPage:
    return svc.search(db, q, role, status, page)


@router.get("/export.csv")
def export_users(q: str | None = Query(None, max_length=100), role: Role | None = None,
                 status: AccountStatus | None = None, admin: User = Depends(current_admin),
                 db: Session = Depends(get_db)) -> Response:
    return Response(svc.export_csv(db, q, role, status), media_type="text/csv",
                    headers={"Content-Disposition": 'attachment; filename="stylelease-users.csv"'})


@router.get("/{user_id}", response_model=AdminUserDetail)
def get_user(user_id: int, admin: User = Depends(current_admin), db: Session = Depends(get_db)) -> AdminUserDetail:
    return svc.detail(db, svc.get(db, user_id))


@router.post("/{user_id}/suspend", response_model=AdminUserDetail)
def suspend(user_id: int, data: ReasonIn, admin: User = Depends(current_admin),
            db: Session = Depends(get_db)) -> AdminUserDetail:
    user = svc.get(db, user_id, lock=True)
    svc.suspend(db, admin, user, data.reason)
    return svc.detail(db, user)


@router.post("/{user_id}/reactivate", response_model=AdminUserDetail)
def reactivate(user_id: int, admin: User = Depends(current_admin), db: Session = Depends(get_db)) -> AdminUserDetail:
    user = svc.get(db, user_id, lock=True)
    svc.reactivate(db, admin, user)
    return svc.detail(db, user)
