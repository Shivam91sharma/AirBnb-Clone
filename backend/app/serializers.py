from datetime import date
from sqlalchemy import select
from sqlalchemy.orm import Session
from .models import Booking, Listing, User, Wishlist
from . import schemas, services


def wishlist_ids(db: Session, user: User | None) -> set[int]:
    if not user:
        return set()
    return set(db.scalars(select(Wishlist.listing_id).where(Wishlist.user_id == user.id)))


def card(db: Session, l: Listing, wl: set[int], stats: tuple | None = None) -> schemas.ListingCard:
    rating, count = stats if stats else services.rating_stats(db, l.id)
    return schemas.ListingCard(
        id=l.id, title=l.title, city=l.city, country=l.country, category=l.category,
        price_per_night=l.price_per_night, rating=rating, review_count=count,
        images=[i.url for i in l.images], is_wishlisted=l.id in wl, host_name=l.host.name,
        is_superhost=l.host.is_superhost, max_guests=l.max_guests, bedrooms=l.bedrooms,
    )


def detail(db: Session, l: Listing, wl: set[int]) -> schemas.ListingDetail:
    base = card(db, l, wl).model_dump()
    today = date.today()
    booked = [schemas.DateRange(check_in=b.check_in, check_out=b.check_out)
              for b in l.bookings if b.status == "confirmed" and b.check_out >= today]
    reviews = [schemas.ReviewOut(id=r.id, rating=r.rating, comment=r.comment, created_at=r.created_at,
                                 guest_name=r.guest.name, guest_avatar=r.guest.avatar_url) for r in l.reviews]
    return schemas.ListingDetail(
        **base, description=l.description, lat=l.lat, lng=l.lng, cleaning_fee=l.cleaning_fee,
        beds=l.beds, bathrooms=l.bathrooms, amenities=sorted(a.name for a in l.amenities),
        host=schemas.UserOut.model_validate(l.host), reviews=reviews, booked_ranges=booked,
    )


def booking(b: Booking, with_guest=False, can_review=False) -> schemas.BookingOut:
    l = b.listing
    return schemas.BookingOut(
        id=b.id, listing_id=l.id, listing_title=l.title, listing_city=f"{l.city}, {l.country}",
        listing_image=l.images[0].url if l.images else None, check_in=b.check_in, check_out=b.check_out,
        guests=b.guests, nights=b.nights, subtotal=b.subtotal, cleaning_fee=b.cleaning_fee,
        service_fee=b.service_fee, total=b.total, status=b.status, created_at=b.created_at,
        guest_name=b.guest.name if with_guest else None, can_review=can_review,
    )
