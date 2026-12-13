from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import exists, select
from sqlalchemy.orm import Session, selectinload
from .. import schemas, serializers, services
from ..database import get_db
from ..deps import current_user
from ..models import Booking, Listing, Review, User

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@router.post("", response_model=schemas.BookingOut, status_code=201)
def create_booking(body: schemas.BookingCreate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    l = db.get(Listing, body.listing_id)
    if not l:
        raise HTTPException(404, "Listing not found")
    if l.host_id == user.id:
        raise HTTPException(400, "You can't book your own listing")
    if body.check_in < date.today():
        raise HTTPException(422, "Check-in can't be in the past")
    if body.guests > l.max_guests:
        raise HTTPException(422, f"This place allows up to {l.max_guests} guests")
    if not services.is_available(db, l.id, body.check_in, body.check_out):
        raise HTTPException(409, "Those dates are no longer available")
    q = services.quote(l, body.check_in, body.check_out)
    b = Booking(listing_id=l.id, guest_id=user.id, check_in=body.check_in, check_out=body.check_out,
                guests=body.guests, nights=q["nights"], subtotal=q["subtotal"], cleaning_fee=q["cleaning_fee"],
                service_fee=q["service_fee"], total=q["total"])
    db.add(b)
    db.commit()
    return serializers.booking(b)


@router.get("/me", response_model=list[schemas.BookingOut])
def my_trips(db: Session = Depends(get_db), user: User = Depends(current_user)):
    rows = db.scalars(
        select(Booking).where(Booking.guest_id == user.id).order_by(Booking.check_in.desc())
        .options(selectinload(Booking.listing).selectinload(Listing.images))
    ).all()
    reviewed = set(db.scalars(select(Review.listing_id).where(Review.guest_id == user.id)))
    today = date.today()
    return [serializers.booking(b, can_review=b.status == "confirmed" and b.check_out <= today
                                and b.listing_id not in reviewed) for b in rows]


@router.post("/{booking_id}/cancel", response_model=schemas.BookingOut)
def cancel(booking_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    b = db.get(Booking, booking_id)
    if not b or b.guest_id != user.id:
        raise HTTPException(404, "Booking not found")
    if b.check_in <= date.today():
        raise HTTPException(400, "Past or ongoing stays can't be cancelled")
    b.status = "cancelled"  # frees the dates because only 'confirmed' bookings block availability
    db.commit()
    return serializers.booking(b)
