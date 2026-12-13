from datetime import date
from sqlalchemy import and_, exists, func, select
from sqlalchemy.orm import Session
from .models import Booking, Listing, Review

SERVICE_FEE_RATE = 0.14


def quote(listing: Listing, check_in: date, check_out: date) -> dict:
    nights = (check_out - check_in).days
    subtotal = round(listing.price_per_night * nights, 2)
    service = round(subtotal * SERVICE_FEE_RATE, 2)
    total = round(subtotal + listing.cleaning_fee + service, 2)
    return {"nights": nights, "price_per_night": listing.price_per_night, "subtotal": subtotal,
            "cleaning_fee": listing.cleaning_fee, "service_fee": service, "total": total}


def overlaps(check_in: date, check_out: date, listing_id=None):
    """Two stays overlap when each starts before the other ends.
    Same-day turnover is allowed (one guest's check-out day can be another's check-in)."""
    cond = and_(Booking.status == "confirmed", Booking.check_in < check_out, Booking.check_out > check_in)
    if listing_id is not None:
        cond = and_(cond, Booking.listing_id == listing_id)
    return cond


def is_available(db: Session, listing_id: int, check_in: date, check_out: date) -> bool:
    return db.scalar(select(exists().where(overlaps(check_in, check_out, listing_id)))) is False


def rating_stats(db: Session, listing_id: int) -> tuple[float | None, int]:
    avg, cnt = db.execute(
        select(func.avg(Review.rating), func.count(Review.id)).where(Review.listing_id == listing_id)
    ).one()
    return (round(float(avg), 2) if avg else None), cnt
