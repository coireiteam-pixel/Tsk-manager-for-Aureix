from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models import TaskPriority, TaskStatus
from app.schemas.users import UserRead


class TaskCreate(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    description: str = ""
    status: TaskStatus = TaskStatus.not_started
    priority: TaskPriority = TaskPriority.medium
    completion_percentage: int = Field(default=0, ge=0, le=100)
    group_id: str | None = None
    assignee_ids: list[str] = []
    due_at: datetime | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    completion_percentage: int | None = Field(default=None, ge=0, le=100)
    group_id: str | None = None
    assignee_ids: list[str] | None = None
    due_at: datetime | None = None


class TaskRead(BaseModel):
    id: str
    title: str
    description: str
    status: TaskStatus
    priority: TaskPriority
    completion_percentage: int
    group_id: str | None = None
    created_by_id: str | None = None
    external_source: str | None = None
    external_id: str | None = None
    due_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    assignees: list[UserRead] = []

    model_config = ConfigDict(from_attributes=True)


class HuggingFaceSyncRequest(BaseModel):
    limit: int = Field(default=50, ge=1, le=500)
