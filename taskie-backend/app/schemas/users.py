from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr

from app.models import UserRole


class UserRead(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: UserRole
    avatar_url: str | None = None
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserUpdate(BaseModel):
    name: str | None = None
    role: UserRole | None = None
    avatar_url: str | None = None
    is_active: bool | None = None
