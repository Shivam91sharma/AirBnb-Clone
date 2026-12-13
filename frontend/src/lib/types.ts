export type User = { id: number; name: string; role: "guest" | "host"; avatar_url: string; is_superhost: boolean; joined_at?: string };
export type ListingCardT = {
  id: number; title: string; city: string; country: string; category: string; price_per_night: number;
  rating: number | null; review_count: number; images: string[]; is_wishlisted: boolean; host_name: string;
  is_superhost: boolean; max_guests: number; bedrooms: number;
};
export type Review = { id: number; rating: number; comment: string; created_at: string; guest_name: string; guest_avatar: string };
export type ListingDetailT = ListingCardT & {
  description: string; lat: number; lng: number; cleaning_fee: number; beds: number; bathrooms: number;
  amenities: string[]; host: User; reviews: Review[]; booked_ranges: { check_in: string; check_out: string }[];
};
export type Quote = { nights: number; price_per_night: number; subtotal: number; cleaning_fee: number; service_fee: number; total: number };
export type Booking = {
  id: number; listing_id: number; listing_title: string; listing_city: string; listing_image: string | null;
  check_in: string; check_out: string; guests: number; nights: number; subtotal: number; cleaning_fee: number;
  service_fee: number; total: number; status: "confirmed" | "cancelled"; created_at: string; guest_name?: string | null;
  can_review: boolean;
};
export type HostListing = ListingCardT & { bookings: Booking[]; earnings: number };
export type Page = { items: ListingCardT[]; total: number; page: number; pages: number };
export type Filters = { categories: string[]; amenities: string[]; min_price: number; max_price: number };
