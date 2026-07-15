import hashlib
from itertools import islice
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import and_, select
from sqlalchemy.orm import Session, selectinload

from app.config import get_settings
from app.models import Task, User
from app.schemas.tasks import TaskCreate, TaskUpdate


settings = get_settings()


def _users_by_ids(db: Session, user_ids: list[str]) -> list[User]:
    if not user_ids:
        return []
    users = list(db.scalars(select(User).where(User.id.in_(user_ids))).all())
    if len(users) != len(set(user_ids)):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="One or more assignees were not found")
    return users


def list_tasks(db: Session) -> list[Task]:
    return list(db.scalars(select(Task).options(selectinload(Task.assignees)).order_by(Task.updated_at.desc())).all())


def get_task_or_404(db: Session, task_id: str) -> Task:
    task = db.scalar(select(Task).options(selectinload(Task.assignees)).where(Task.id == task_id))
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


def create_task(db: Session, payload: TaskCreate, created_by_id: str | None = None) -> Task:
    data = payload.model_dump(exclude={"assignee_ids"})
    task = Task(**data, created_by_id=created_by_id)
    task.assignees = _users_by_ids(db, payload.assignee_ids)
    db.add(task)
    db.commit()
    db.refresh(task)
    return get_task_or_404(db, task.id)


def update_task(db: Session, task_id: str, payload: TaskUpdate) -> Task:
    task = get_task_or_404(db, task_id)
    data = payload.model_dump(exclude_unset=True)
    assignee_ids = data.pop("assignee_ids", None)
    for field, value in data.items():
        setattr(task, field, value)
    if assignee_ids is not None:
        task.assignees = _users_by_ids(db, assignee_ids)
    db.commit()
    return get_task_or_404(db, task.id)


def delete_task(db: Session, task_id: str) -> None:
    task = get_task_or_404(db, task_id)
    db.delete(task)
    db.commit()


def _row_value(row: dict[str, Any], field: str | None) -> str | None:
    if not field:
        return None
    value = row.get(field)
    return str(value).strip() if value is not None else None


def _external_id(row: dict[str, Any], title: str, description: str) -> str:
    configured_id = _row_value(row, settings.huggingface_external_id_field)
    if configured_id:
        return configured_id
    digest = hashlib.sha256(f"{title}\n{description}".encode("utf-8")).hexdigest()
    return digest[:32]


def sync_tasks_from_huggingface(db: Session, limit: int | None = None) -> dict[str, int]:
    if not settings.huggingface_dataset_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="HUGGINGFACE_DATASET_ID is not configured")

    from datasets import load_dataset

    dataset = load_dataset(
        settings.huggingface_dataset_id,
        split=settings.huggingface_dataset_split,
        streaming=True,
        token=settings.huggingface_token,
    )

    created = 0
    skipped = 0
    max_rows = limit or settings.huggingface_sync_limit
    for row in islice(dataset, max_rows):
        title = _row_value(row, settings.huggingface_title_field)
        description = _row_value(row, settings.huggingface_description_field) or ""
        if not title:
            skipped += 1
            continue

        external_id = _external_id(row, title, description)
        exists = db.scalar(
            select(Task).where(
                and_(
                    Task.external_source == settings.huggingface_dataset_id,
                    Task.external_id == external_id,
                )
            )
        )
        if exists:
            skipped += 1
            continue

        db.add(
            Task(
                title=title[:255],
                description=description,
                external_source=settings.huggingface_dataset_id,
                external_id=external_id,
            )
        )
        created += 1

    db.commit()
    return {"created": created, "skipped": skipped}
