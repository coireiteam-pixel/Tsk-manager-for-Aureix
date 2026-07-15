from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.notifications import NotificationRead
from app.security import get_current_user
from app.services.notification_service import list_notifications, mark_notification_read


router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=list[NotificationRead])
def index(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return list_notifications(db, current_user.id)


@router.patch("/{notification_id}/read", response_model=NotificationRead)
def mark_read(notification_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return mark_notification_read(db, notification_id, current_user.id)
