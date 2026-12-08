"""/api/notifications: the signed-in user's own notifications and reminders (FR-056, FR-057, UC-08
steps 1 and 2, #229 to #240): list by tab with the unread count, mark one or all as read (#419)."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import current_user
from app.db.session import get_db
from app.models import User
from app.schemas.notification import NotificationListOut, NotificationOut, NotificationTab
from app.services import notification_service

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=NotificationListOut)
def my_notifications(tab: NotificationTab = "all", user: User = Depends(current_user),
                     db: Session = Depends(get_db)) -> NotificationListOut:
    items = notification_service.list_for(db, user, tab)
    return NotificationListOut(items=[NotificationOut.model_validate(n, from_attributes=True) for n in items],
                               unread=notification_service.unread_count(db, user))


@router.post("/read-all")
def read_all(user: User = Depends(current_user), db: Session = Depends(get_db)) -> dict[str, int]:
    notification_service.mark_read(db, user, None)
    return {"unread": 0}


@router.post("/{notification_id}/read")
def read_one(notification_id: int, user: User = Depends(current_user), db: Session = Depends(get_db)) -> dict[str, int]:
    notification_service.mark_read(db, user, notification_id)
    return {"unread": notification_service.unread_count(db, user)}
