from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import User
from app.schemas.auth import GoogleLoginRequest, LoginRequest, RegisterRequest
from app.security import create_access_token, hash_password, verify_password


def register_user(db: Session, payload: RegisterRequest) -> tuple[str, User]:
    existing = db.scalar(select(User).where(User.email == payload.email))
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already exists")

    user = User(
        email=payload.email,
        name=payload.name,
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return create_access_token(user.id, {"role": user.role.value}), user


def login_user(db: Session, payload: LoginRequest) -> tuple[str, User]:
    user = db.scalar(select(User).where(User.email == payload.email))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account disabled")
    return create_access_token(user.id, {"role": user.role.value}), user


def login_google_user(db: Session, payload: GoogleLoginRequest) -> tuple[str, User]:
    user = db.scalar(select(User).where(User.google_sub == payload.sub))
    if not user:
        user = db.scalar(select(User).where(User.email == payload.email))

    if user:
        user.google_sub = payload.sub
        user.name = payload.name
        user.avatar_url = payload.picture
        user.role = payload.role if not user.role else user.role
    else:
        user = User(
            email=payload.email,
            name=payload.name,
            role=payload.role,
            google_sub=payload.sub,
            avatar_url=payload.picture,
        )
        db.add(user)

    db.commit()
    db.refresh(user)
    return create_access_token(user.id, {"role": user.role.value}), user
