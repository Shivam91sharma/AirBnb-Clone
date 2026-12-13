from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from .. import schemas, serializers
from ..database import get_db
from ..deps import current_user
from ..models import Listing, User, Wishlist

router = APIRouter(prefix="/api/wishlist", tags=["wishlist"])


@router.get("", response_model=list[schemas.ListingCard])
def my_wishlist(db: Session = Depends(get_db), user: User = Depends(current_user)):
    rows = db.scalars(select(Listing).join(Wishlist, Wishlist.listing_id == Listing.id)
                      .where(Wishlist.user_id == user.id).order_by(Wishlist.created_at.desc())
                      .options(selectinload(Listing.images), selectinload(Listing.host))).all()
    return [serializers.card(db, l, {l.id}) for l in rows]


@router.post("/{listing_id}/toggle")
def toggle(listing_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    if not db.get(Listing, listing_id):
        raise HTTPException(404, "Listing not found")
    row = db.get(Wishlist, (user.id, listing_id))
    if row:
        db.delete(row)
    else:
        db.add(Wishlist(user_id=user.id, listing_id=listing_id))
    db.commit()
    return {"wishlisted": row is None}
