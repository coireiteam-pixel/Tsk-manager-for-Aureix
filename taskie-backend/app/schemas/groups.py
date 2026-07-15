from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.users import UserRead


class GroupCreate(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    description: str = ""
    color: str = "#4f46e5"
    lead_id: str | None = None
    member_ids: list[str] = []


class GroupUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    color: str | None = None
    lead_id: str | None = None
    member_ids: list[str] | None = None


class GroupRead(BaseModel):
    id: str
    name: str
    description: str
    color: str
    lead_id: str | None = None
    created_at: datetime
    members: list[UserRead] = []

    model_config = ConfigDict(from_attributes=True)
