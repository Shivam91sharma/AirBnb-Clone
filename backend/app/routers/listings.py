import math
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import exists, func, or_, select
from sqlalchemy.orm import Session, selectinload
from .. import schemas, serializers, services
from ..database import get_db
from ..deps import current_user, optional_user
from ..models import Amenity, Booking, Listing, Review, User

router = APIRouter(prefix="/api/listings", tags=["listings"])

LOAD = (selectinload(Listing.images), selectinload(Listing.host), selectinload(Listing.amenities))


@router.get("", response_model=schemas.ListingPage)
def search_listings(
    location: str | None = None,
    check_in: date | None = None,
    check_out: date | None = None,
    guests: int | None = Query(None, ge=1),
    min_price: float | None = Query(None, ge=0),
    max_price: float | None = Query(None, ge=0),
    category: str | None = None,
    amenities: list[str] | None = Query(None),
    bedrooms: int | None = Query(None, ge=0),
    sort: str = Query("recommended", pattern="^(recommended|price_asc|price_desc|rating)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=48),
    db: Session = Depends(get_db),
    user: User | None = Depends(optional_user),
):
    if bool(check_in) != bool(check_out):
        raise HTTPException(422, "Provide both check_in and check_out")
    if check_in and check_out and check_out <= check_in:
        raise HTTPException(422, "Check-out must be after check-in")

    conds = []
    if location:
        like = f"%{location.strip()}%"
        conds.append(or_(Listing.city.ilike(like), Listing.country.ilike(like), Listing.title.ilike(like)))
    if guests:
        conds.append(Listing.max_guests >= guests)
    if min_price is not None:
        conds.append(Listing.price_per_night >= min_price)
    if max_price is not None:
        conds.append(Listing.price_per_night <= max_price)
    if category:
        conds.append(Listing.category == category)
    if bedrooms:
        conds.append(Listing.bedrooms >= bedrooms)
    for name in amenities or []:
        conds.append(Listing.amenities.any(Amenity.name == name))
    if check_in and check_out:
        conds.append(~exists().where(services.overlaps(check_in, check_out, None), Booking.listing_id == Listing.id))

    total = db.scalar(select(func.count()).select_from(Listing).where(*conds)) or 0

    stats = (select(Review.listing_id.label("lid"), func.avg(Review.rating).label("avg"),
                    func.count(Review.id).label("cnt")).group_by(Review.listing_id).subquery())
    q = select(Listing, stats.c.avg, stats.c.cnt).outerjoin(stats, stats.c.lid == Listing.id).where(*conds).options(*LOAD)
    order = {
        "price_asc": [Listing.price_per_night.asc()],
        "price_desc": [Listing.price_per_night.desc()],
        "rating": [func.coalesce(stats.c.avg, 0).desc()],
    }.get(sort, [Listing.id.asc()])
    rows = db.execute(q.order_by(*order).offset((page - 1) * page_size).limit(page_size)).all()

    wl = serializers.wishlist_ids(db, user)
    items = [serializers.card(db, l, wl, (round(float(avg), 2) if avg else None, cnt or 0)) for l, avg, cnt in rows]
    return schemas.ListingPage(items=items, total=total, page=page, pages=max(1, math.ceil(total / page_size)))


@router.get("/meta/filters")
def filter_options(db: Session = Depends(get_db)):
    cats = db.scalars(select(Listing.category).distinct().order_by(Listing.category)).all()
    ams = db.scalars(select(Amenity.name).order_by(Amenity.name)).all()
    lo, hi = db.execute(select(func.min(Listing.price_per_night), func.max(Listing.price_per_night))).one()
    return {"categories": cats, "amenities": ams, "min_price": lo or 0, "max_price": hi or 0}


@router.get("/{listing_id}", response_model=schemas.ListingDetail)
def get_listing(listing_id: int, db: Session = Depends(get_db), user: User | None = Depends(optional_user)):
    l = db.get(Listing, listing_id)
    if not l:
        raise HTTPException(404, "Listing not found")
    return serializers.detail(db, l, serializers.wishlist_ids(db, user))


@router.get("/{listing_id}/quote", response_model=schemas.Quote)
def get_quote(listing_id: int, check_in: date, check_out: date, db: Session = Depends(get_db)):
    l = db.get(Listing, listing_id)
    if not l:
        raise HTTPException(404, "Listing not found")
    if check_out <= check_in:
        raise HTTPException(422, "Check-out must be after check-in")
    return services.quote(l, check_in, check_out)


@router.post("/{listing_id}/reviews", response_model=schemas.ReviewOut, status_code=201)
def add_review(listing_id: int, body: schemas.ReviewIn, db: Session = Depends(get_db),
               user: User = Depends(current_user)):
    """Only guests with a completed (past, confirmed) stay can review, once per listing."""
    today = date.today()
    stayed = db.scalar(select(exists().where(Booking.listing_id == listing_id, Booking.guest_id == user.id,
                                             Booking.status == "confirmed", Booking.check_out <= today)))
    if not stayed:
        raise HTTPException(403, "You can review a listing after you have stayed there")
    if db.scalar(select(exists().where(Review.listing_id == listing_id, Review.guest_id == user.id))):
        raise HTTPException(409, "You already reviewed this listing")
    r = Review(listing_id=listing_id, guest_id=user.id, rating=body.rating, comment=body.comment)
    db.add(r)
    db.commit()
    return schemas.ReviewOut(id=r.id, rating=r.rating, comment=r.comment, created_at=r.created_at,
                             guest_name=user.name, guest_avatar=user.avatar_url)
