from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Group, User
from app.schemas.groups import GroupCreate, GroupUpdate


def _users_by_ids(db: Session, user_ids: list[str]) -> list[User]:
    if not user_ids:
        return []
    users = list(db.scalars(select(User).where(User.id.in_(user_ids))).all())
    if len(users) != len(set(user_ids)):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="One or more users were not found")
    return users


def list_groups(db: Session) -> list[Group]:
    return list(db.scalars(select(Group).options(selectinload(Group.members)).order_by(Group.created_at.desc())).all())


def get_group_or_404(db: Session, group_id: str) -> Group:
    group = db.scalar(select(Group).options(selectinload(Group.members)).where(Group.id == group_id))
    if not group:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Group not found")
    return group


def create_group(db: Session, payload: GroupCreate) -> Group:
    group = Group(
        name=payload.name,
        description=payload.description,
        color=payload.color,
        lead_id=payload.lead_id,
    )
    group.members = _users_by_ids(db, payload.member_ids)
    db.add(group)
    db.commit()
    db.refresh(group)
    return get_group_or_404(db, group.id)


def update_group(db: Session, group_id: str, payload: GroupUpdate) -> Group:
    group = get_group_or_404(db, group_id)
    data = payload.model_dump(exclude_unset=True)
    member_ids = data.pop("member_ids", None)
    for field, value in data.items():
        setattr(group, field, value)
    if member_ids is not None:
        group.members = _users_by_ids(db, member_ids)
    db.commit()
    return get_group_or_404(db, group.id)


def delete_group(db: Session, group_id: str) -> None:
    group = get_group_or_404(db, group_id)
    db.delete(group)
    db.commit()
