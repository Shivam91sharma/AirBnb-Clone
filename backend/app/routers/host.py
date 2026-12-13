from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from .. import schemas, serializers
from ..database import get_db
from ..deps import host_user
from ..models import Amenity, Listing, ListingImage, User

router = APIRouter(prefix="/api/host/listings", tags=["host"])


def _apply(db: Session, l: Listing, body: schemas.ListingIn):
    for f in ("title", "description", "city", "country", "category", "price_per_night", "cleaning_fee",
              "max_guests", "bedrooms", "beds", "bathrooms", "lat", "lng"):
        setattr(l, f, getattr(body, f))
    l.images = [ListingImage(url=u.strip(), position=i) for i, u in enumerate(body.image_urls) if u.strip()]
    names = {n.strip() for n in body.amenities if n.strip()}
    found = {a.name: a for a in db.scalars(select(Amenity).where(Amenity.name.in_(names)))} if names else {}
    l.amenities = [found.get(n) or Amenity(name=n) for n in sorted(names)]


def _owned(db: Session, listing_id: int, host: User) -> Listing:
    l = db.get(Listing, listing_id)
    if not l:
        raise HTTPException(404, "Listing not found")
    if l.host_id != host.id:
        raise HTTPException(403, "This isn't your listing")
    return l


@router.get("", response_model=list[schemas.HostListing])
def my_listings(db: Session = Depends(get_db), host: User = Depends(host_user)):
    rows = db.scalars(select(Listing).where(Listing.host_id == host.id).order_by(Listing.id.desc())
                      .options(selectinload(Listing.bookings))).all()
    out = []
    for l in rows:
        bks = sorted(l.bookings, key=lambda b: b.check_in, reverse=True)
        out.append(schemas.HostListing(
            **serializers.card(db, l, set()).model_dump(),
            bookings=[serializers.booking(b, with_guest=True) for b in bks],
            earnings=round(sum(b.total - b.service_fee for b in bks if b.status == "confirmed"), 2)))
    return out


@router.post("", response_model=schemas.ListingCard, status_code=201)
def create_listing(body: schemas.ListingIn, db: Session = Depends(get_db), host: User = Depends(host_user)):
    l = Listing(host_id=host.id)
    _apply(db, l, body)
    db.add(l)
    db.commit()
    return serializers.card(db, l, set())


@router.put("/{listing_id}", response_model=schemas.ListingCard)
def update_listing(listing_id: int, body: schemas.ListingIn, db: Session = Depends(get_db),
                   host: User = Depends(host_user)):
    l = _owned(db, listing_id, host)
    _apply(db, l, body)
    db.commit()
    return serializers.card(db, l, set())


@router.delete("/{listing_id}", status_code=204)
def delete_listing(listing_id: int, db: Session = Depends(get_db), host: User = Depends(host_user)):
    db.delete(_owned(db, listing_id, host))
    db.commit()
