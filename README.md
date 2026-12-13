# Airbnb Clone – SDE Fullstack Assignment

A full-stack Airbnb-style marketplace: browse and search stays, view listings, book date ranges (with overlap protection), manage trips, and host your own listings.

**Stack:** Next.js 14 (App Router, TypeScript, Tailwind) · FastAPI · SQLAlchemy 2 · SQLite

- Live app: https://air-bnb-clone-gilt.vercel.app
- API docs (Swagger): https://airbnb-clone-api-horq.onrender.com/docs
- Source code: https://github.com/Shivam91sharma/AirBnb-Clone

## Run locally

```bash
# 1. Backend  (http://localhost:8000, docs at /docs)
cd backend
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload                          # creates + seeds airbnb.db on first start

# 2. Frontend (http://localhost:3000)
cd frontend
cp .env.example .env.local                             # NEXT_PUBLIC_API_URL=http://localhost:8000
npm install && npm run dev
```

Run the API tests with `cd backend && python -m pytest -q`.

> After pulling changes to seed data, delete `backend/airbnb.db` once so it is re-seeded.

## Pages
| Route | What it is |
|---|---|
| `/` | Explore: search, category row, filters, infinite scroll |
| `/listings/[id]` | Listing detail: gallery, calendar, booking card, reviews, host |
| `/listings/[id]/book` | Review and confirm booking |
| `/trips` | My Trips: upcoming, past, cancelled |
| `/wishlist` | Saved stays |
| `/host`, `/host/new`, `/host/[id]` | Host dashboard, create and edit listing |
| `/info/[slug]` | "Coming soon" placeholders (footer, Experiences, Services, Help) |

## Demo accounts (mocked auth)
Real login is out of scope. Open the avatar menu (top right) and **Switch demo account**. Guests (e.g. *Demo Guest*) can book, review and save; hosts (e.g. *Priya Nair*) can also create, edit and delete listings. The chosen user id is sent as an `X-User-Id` header.

## Features
- **Explore:** photo cards with image carousel, search bar (location, dates, guests), category row, filters (price, bedrooms, amenities, sort) with live result count, infinite scroll, skeleton loaders, empty/error states.
- **Listing page:** photo gallery modal, *Guest favourite* strip, amenities, availability calendar with booked dates blocked, sticky booking card with price breakdown, review histogram and category scores, *Meet your host* card, *Things to know* (house rules, safety, cancellation), map, mobile reserve bar.
- **Airbnb details:** ₹ prices with Indian digit grouping, two-line cards (`₹X for N nights` when dates are chosen), pill search bar with a single *When* cell and a *Suggested destinations* dropdown, *Become a host* link, three-column footer.
- **Booking:** date + guest validation, overlap-safe booking with a review-and-confirm page (no payment step), confirmation, **Trips** page (upcoming/past/cancelled), cancellation that frees the dates.
- **Host:** dashboard with reservations and earnings, create/edit/delete listings.
- **Extras:** wishlist, toasts, leave a review after a completed stay, superhost badges, responsive layout.

## Architecture
```
frontend/ (Next.js)  ──HTTP/JSON──▶  backend/ (FastAPI)  ──SQLAlchemy──▶  SQLite
  src/app          pages               app/routers      HTTP layer (one file per resource)
  src/components   reusable UI         app/services.py  pricing + availability rules
  src/lib          api client, dates   app/serializers  ORM → response schemas
                                       app/schemas.py   Pydantic validation
                                       app/models.py    tables, constraints
                                       app/seed.py      demo data (24 listings)
```
Business rules live in `services.py` (not in routes) so they are reusable and testable.

## Database schema
```mermaid
erDiagram
  USERS ||--o{ LISTINGS : hosts
  USERS ||--o{ BOOKINGS : makes
  USERS ||--o{ REVIEWS : writes
  USERS ||--o{ WISHLIST : saves
  LISTINGS ||--o{ LISTING_IMAGES : has
  LISTINGS ||--o{ BOOKINGS : receives
  LISTINGS ||--o{ REVIEWS : has
  LISTINGS ||--o{ WISHLIST : "saved in"
  LISTINGS }o--o{ AMENITIES : "listing_amenities"
```
| Table | Key columns / constraints |
|---|---|
| users | role CHECK in (guest, host), is_superhost |
| listings | host_id FK, city (indexed), category (indexed), price > 0, max_guests > 0 |
| listing_images | listing_id FK (cascade), position |
| amenities / listing_amenities | many-to-many join, unique amenity name |
| bookings | listing_id FK, guest_id FK, `CHECK(check_out > check_in)`, status CHECK in (confirmed, cancelled), price snapshot (subtotal, cleaning, service, total) |
| reviews | rating CHECK 1–5, one review per guest per listing (enforced in API) |
| wishlist | composite PK (user_id, listing_id) |

Bookings store a **price snapshot** so later price edits don't change past trips.

### Availability rule
Two stays overlap when `new.check_in < existing.check_out AND new.check_out > existing.check_in`, counting only `confirmed` bookings. Check-out day is free for someone else's check-in (same-day turnover). The check is done on the server at booking time (HTTP 409 if taken), in the search filter (listings unavailable for the chosen dates are hidden), and mirrored in the calendar UI. Cancelling sets status to `cancelled`, which releases the dates.

## API overview
| Method | Path | Notes |
|---|---|---|
| GET | `/api/users` · `/api/users/me` | demo accounts |
| GET | `/api/listings` | `location, check_in, check_out, guests, min_price, max_price, category, amenities, bedrooms, sort, page, page_size` |
| GET | `/api/listings/meta/filters` | categories, amenities, price bounds |
| GET | `/api/listings/{id}` | detail with reviews, host, booked ranges |
| GET | `/api/listings/{id}/quote` | price breakdown for a date range |
| POST | `/api/listings/{id}/reviews` | only after a completed stay |
| POST | `/api/bookings` | 409 on overlap, 422 on invalid dates/guests |
| GET | `/api/bookings/me` | My Trips |
| POST | `/api/bookings/{id}/cancel` | |
| GET/POST | `/api/host/listings` | host dashboard (with bookings, earnings) / create |
| PUT/DELETE | `/api/host/listings/{id}` | owner only (403 otherwise) |
| GET | `/api/wishlist` · POST `/api/wishlist/{id}/toggle` | |

## Assumptions
- Auth is mocked with demo accounts; there is no payment step (the brief allows mocked checkout), so booking is confirmed directly.
- Messaging, help centre, experiences/services, language/currency and similar sections are "Coming soon" placeholder pages (`/info/<slug>`), as allowed by the brief.
- Listing photos are curated Unsplash house and interior images (see `backend/app/photos.py`); hosts add photos by URL. If an image fails to load, the UI swaps in a placeholder.
- Category scores (Cleanliness, Accuracy, ...) on the listing page are illustrative: the model stores one rating per review, so they are derived from the overall rating. The 5-to-1 star histogram is computed from real reviews.
- Prices are in Indian rupees (₹); service fee is 14% of the nightly subtotal.
- The free hosting tier resets the SQLite file on restart, so the app re-seeds itself on startup when empty (bookings made during a demo are lost on a cold start). The first request after idle can take 30-60 s while the server wakes.
- Airbnb's logo, name and layout patterns are used only for this educational assignment.

## Deploy
- **Backend → Render** (Web Service, root `backend`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`; `render.yaml` included).
- **Frontend → Vercel** (root `frontend`, env `NEXT_PUBLIC_API_URL=<Render URL>`).
