from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field, model_validator


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    role: str
    avatar_url: str
    is_superhost: bool = False
    joined_at: date | None = None


class ListingCard(BaseModel):
    id: int
    title: str
    city: str
    country: str
    category: str
    price_per_night: float
    rating: float | None
    review_count: int
    images: list[str]
    is_wishlisted: bool = False
    host_name: str
    is_superhost: bool
    max_guests: int
    bedrooms: int


class ListingPage(BaseModel):
    items: list[ListingCard]
    total: int
    page: int
    pages: int


class ReviewOut(BaseModel):
    id: int
    rating: int
    comment: str
    created_at: datetime
    guest_name: str
    guest_avatar: str


class DateRange(BaseModel):
    check_in: date
    check_out: date


class ListingDetail(ListingCard):
    description: str
    lat: float
    lng: float
    cleaning_fee: float
    beds: int
    bathrooms: int
    amenities: list[str]
    host: UserOut
    reviews: list[ReviewOut]
    booked_ranges: list[DateRange]


class Quote(BaseModel):
    nights: int
    price_per_night: float
    subtotal: float
    cleaning_fee: float
    service_fee: float
    total: float


class BookingCreate(BaseModel):
    listing_id: int
    check_in: date
    check_out: date
    guests: int = Field(ge=1, le=20)

    @model_validator(mode="after")
    def _dates(self):
        if self.check_out <= self.check_in:
            raise ValueError("Check-out must be after check-in")
        return self


class BookingOut(BaseModel):
    id: int
    listing_id: int
    listing_title: str
    listing_city: str
    listing_image: str | None
    check_in: date
    check_out: date
    guests: int
    nights: int
    subtotal: float
    cleaning_fee: float
    service_fee: float
    total: float
    status: str
    created_at: datetime
    guest_name: str | None = None
    can_review: bool = False


class ListingIn(BaseModel):
    title: str = Field(min_length=5, max_length=140)
    description: str = Field(min_length=20)
    city: str = Field(min_length=1, max_length=80)
    country: str = Field(min_length=1, max_length=80)
    category: str
    price_per_night: float = Field(gt=0, le=100000)
    cleaning_fee: float = Field(ge=0, default=0)
    max_guests: int = Field(ge=1, le=20, default=2)
    bedrooms: int = Field(ge=0, le=20, default=1)
    beds: int = Field(ge=1, le=30, default=1)
    bathrooms: int = Field(ge=1, le=20, default=1)
    lat: float = 0
    lng: float = 0
    image_urls: list[str] = Field(min_length=1, max_length=10)
    amenities: list[str] = []


class ReviewIn(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str = Field(min_length=3, max_length=1000)


class HostListing(ListingCard):
    bookings: list[BookingOut]
    earnings: float
