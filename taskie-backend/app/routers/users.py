from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.users import UserRead, UserUpdate
from app.security import get_current_user, require_admin
from app.services.user_service import get_user_or_404, list_users, update_user


router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserRead])
def index(db: Session = Depends(get_db), _admin=Depends(require_admin)):
    return list_users(db)


@router.get("/{user_id}", response_model=UserRead)
def show(user_id: str, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    if current_user.role != "admin" and current_user.id != user_id:
        return current_user
    return get_user_or_404(db, user_id)


@router.patch("/{user_id}", response_model=UserRead)
def update(user_id: str, payload: UserUpdate, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    return update_user(db, user_id, payload)
