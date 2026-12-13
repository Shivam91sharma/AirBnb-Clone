from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session
from .database import get_db
from .models import User


def optional_user(x_user_id: int | None = Header(default=None), db: Session = Depends(get_db)) -> User | None:
    """Mocked auth: the frontend sends the chosen demo user's id in X-User-Id."""
    return db.get(User, x_user_id) if x_user_id else None


def current_user(user: User | None = Depends(optional_user)) -> User:
    if not user:
        raise HTTPException(401, "Log in to continue")
    return user


def host_user(user: User = Depends(current_user)) -> User:
    if user.role != "host":
        raise HTTPException(403, "Only hosts can do this")
    return user
