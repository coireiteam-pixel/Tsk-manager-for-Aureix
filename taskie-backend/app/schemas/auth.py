from pydantic import BaseModel, EmailStr, Field

from app.models import UserRole
from app.schemas.users import UserRead


class RegisterRequest(BaseModel):
    email: EmailStr
    name: str = Field(min_length=2, max_length=255)
    password: str = Field(min_length=8, max_length=128)
    role: UserRole = UserRole.employee


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class GoogleLoginRequest(BaseModel):
    sub: str
    email: EmailStr
    name: str
    picture: str | None = None
    role: UserRole = UserRole.employee


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead
