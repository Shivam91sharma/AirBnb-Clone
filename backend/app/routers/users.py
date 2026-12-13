from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..database import get_db
from ..deps import current_user
from ..models import User
from ..schemas import UserOut

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("", response_model=list[UserOut])
def demo_users(db: Session = Depends(get_db)):
    """Mocked login: the UI lets you switch between these seeded guests and hosts."""
    return db.scalars(select(User).order_by(User.role.desc(), User.id)).all()


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user
