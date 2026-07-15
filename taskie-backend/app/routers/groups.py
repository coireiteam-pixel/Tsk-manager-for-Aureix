from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.groups import GroupCreate, GroupRead, GroupUpdate
from app.security import get_current_user, require_admin
from app.services.group_service import create_group, delete_group, get_group_or_404, list_groups, update_group


router = APIRouter(prefix="/groups", tags=["groups"])


@router.get("", response_model=list[GroupRead])
def index(db: Session = Depends(get_db), _user=Depends(get_current_user)):
    return list_groups(db)


@router.post("", response_model=GroupRead, status_code=status.HTTP_201_CREATED)
def create(payload: GroupCreate, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    return create_group(db, payload)


@router.get("/{group_id}", response_model=GroupRead)
def show(group_id: str, db: Session = Depends(get_db), _user=Depends(get_current_user)):
    return get_group_or_404(db, group_id)


@router.patch("/{group_id}", response_model=GroupRead)
def update(group_id: str, payload: GroupUpdate, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    return update_group(db, group_id, payload)


@router.delete("/{group_id}", status_code=status.HTTP_204_NO_CONTENT)
def destroy(group_id: str, db: Session = Depends(get_db), _admin=Depends(require_admin)):
    delete_group(db, group_id)
