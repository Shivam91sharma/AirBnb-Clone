import random
from datetime import date, datetime, timedelta
from sqlalchemy.orm import Session
from .models import Amenity, Booking, Listing, ListingImage, Review, User, Wishlist
from . import services
from .photos import photos_for

USD_TO_INR = 80  # listing prices below were drafted in USD; stored in rupees

AMENITIES = ["Wifi", "Kitchen", "Free parking", "Air conditioning", "Pool", "Hot tub", "Washer", "TV",
             "Workspace", "Beach access", "Fireplace", "Gym", "BBQ grill", "Pets allowed", "Lake access"]

HOSTS = [("Priya Nair", True), ("Marco Bellini", True), ("Aiko Tanaka", False), ("Sofia Alvarez", True)]
GUESTS = ["Demo Guest", "Arjun Mehta", "Emma Wilson", "Liam Carter"]

# title, city, country, lat, lng, category, price, guests, bedrooms, beds, baths, host, blurb
L = [
    ("Beachfront bungalow with sunset deck", "Goa", "India", 15.55, 73.76, "Beachfront", 120, 4, 2, 3, 1, 0, "Step off the deck and onto the sand."),
    ("Surf shack steps from the waves", "Canggu", "Indonesia", -8.65, 115.14, "Beachfront", 85, 3, 1, 2, 1, 3, "Wake up to the sound of the break."),
    ("Oceanfront villa with infinity pool", "Phuket", "Thailand", 7.88, 98.39, "Beachfront", 310, 8, 4, 5, 4, 3, "Four suites, one endless view of the Andaman Sea."),
    ("Cosy pine cabin by the river", "Manali", "India", 32.24, 77.19, "Cabins", 70, 4, 2, 2, 1, 0, "Woodstove evenings and Himalayan mornings."),
    ("A-frame cabin in the forest", "Asheville", "United States", 35.6, -82.55, "Cabins", 165, 4, 1, 2, 1, 1, "Floor-to-ceiling windows among the trees."),
    ("Log cabin with private hot tub", "Banff", "Canada", 51.18, -115.57, "Cabins", 240, 6, 3, 4, 2, 1, "Soak under the stars after a day on the slopes."),
    ("Clifftop home with panoramic views", "Santorini", "Greece", 36.42, 25.43, "Amazing views", 280, 4, 2, 2, 2, 3, "The caldera, the sunset, and nothing in between."),
    ("Sky-high loft above the city", "Hong Kong", "China", 22.3, 114.17, "Amazing views", 190, 2, 1, 1, 1, 2, "Floor 48 with a skyline that never sleeps."),
    ("Mountain-view chalet", "Interlaken", "Switzerland", 46.69, 7.86, "Amazing views", 260, 5, 2, 3, 2, 1, "Alps on every side, fondue on the table."),
    ("Farmhouse among the vineyards", "Tuscany", "Italy", 43.77, 11.25, "Countryside", 175, 6, 3, 4, 2, 1, "Wake up to rolling hills and fresh espresso."),
    ("Restored stone barn", "Cotswolds", "United Kingdom", 51.83, -1.84, "Countryside", 150, 5, 2, 3, 1, 2, "Beams, books and a roaring fire."),
    ("Tea estate bungalow", "Munnar", "India", 10.09, 77.06, "Countryside", 95, 4, 2, 2, 2, 0, "Mist, tea gardens and slow mornings."),
    ("Tiny home on wheels", "Portland", "United States", 45.52, -122.68, "Tiny homes", 78, 2, 1, 1, 1, 1, "Small footprint, big sky."),
    ("Minimalist micro-cabin", "Kyoto", "Japan", 35.01, 135.77, "Tiny homes", 98, 2, 1, 1, 1, 2, "A quiet cedar retreat near the bamboo groves."),
    ("Hobbit-style garden hideaway", "Brecon Beacons", "United Kingdom", 52.13, -3.78, "Tiny homes", 88, 2, 1, 1, 1, 2, "Round door, grass roof, endless charm."),
    ("Architect-designed glass house", "Mexico City", "Mexico", 19.43, -99.13, "Design", 210, 4, 2, 2, 2, 3, "Concrete, glass and a courtyard full of light."),
    ("Mid-century modern retreat", "Palm Springs", "United States", 33.83, -116.55, "Design", 230, 6, 3, 4, 2, 1, "Butterfly roof, pool and desert modernism."),
    ("Industrial loft in a former mill", "Copenhagen", "Denmark", 55.68, 12.57, "Design", 170, 3, 1, 2, 1, 2, "Exposed brick, tall windows, Danish design."),
    ("Lakeside cottage with dock", "Lake Como", "Italy", 45.99, 9.26, "Lakefront", 220, 5, 2, 3, 2, 3, "Coffee on the dock, lake at your feet."),
    ("Lake house with kayaks", "Udaipur", "India", 24.58, 73.68, "Lakefront", 130, 6, 3, 4, 2, 0, "Palaces on the horizon, water at the door."),
    ("Private island hut", "Baa Atoll", "Maldives", 3.2, 73.22, "Islands", 400, 2, 1, 1, 1, 3, "Turquoise water in every direction."),
    ("Stilt house over the lagoon", "Bora Bora", "French Polynesia", -16.5, -151.74, "Islands", 520, 2, 1, 1, 1, 3, "Glass floor panels and a ladder into the lagoon."),
    ("Heritage haveli with courtyard", "Jaipur", "India", 26.91, 75.79, "Trending", 110, 6, 3, 4, 3, 0, "Painted arches, a rooftop terrace and chai at sunrise."),
    ("Canal-side apartment", "Amsterdam", "Netherlands", 52.37, 4.9, "Trending", 195, 3, 1, 2, 1, 2, "Bikes, bridges and a houseboat view."),
]
PHOTO_SETS = 5
COMMENTS = ["Spotless, beautiful and exactly like the photos. We'd book again.",
            "Host was incredibly responsive and the location was perfect.",
            "Great value. The view alone was worth the trip.",
            "Super comfortable bed, lovely kitchen, very peaceful.",
            "Perfect for a long weekend. Check-in was effortless.",
            "A little hard to find at night, but the stay itself was wonderful.",
            "Felt like a home away from home. Thank you!"]
EXTRA = ("The space is thoughtfully equipped, with fresh linen, a fully stocked kitchen and fast wifi. "
         "Your host lives nearby and is happy to share local favourites, from the best breakfast spot to hidden viewpoints. "
         "Self check-in is available any time after 3 PM.")


def img(seed: str, w=1200, h=800) -> str:
    return f"https://picsum.photos/seed/{seed}/{w}/{h}"


def seed(db: Session):
    rnd = random.Random(7)
    am = {n: Amenity(name=n) for n in AMENITIES}
    db.add_all(am.values())

    hosts = [User(name=n, email=f"{n.split()[0].lower()}@host.demo", role="host", is_superhost=s,
                  avatar_url=f"https://i.pravatar.cc/150?u=host{i}", joined_at=date(2019 + i % 4, 3, 1))
             for i, (n, s) in enumerate(HOSTS)]
    guests = [User(name=n, email=f"{n.split()[0].lower()}@guest.demo", role="guest",
                   avatar_url=f"https://i.pravatar.cc/150?u=guest{i}", joined_at=date(2023, 6, 1))
              for i, n in enumerate(GUESTS)]
    db.add_all(hosts + guests)
    db.flush()

    listings = []
    for i, (title, city, country, lat, lng, cat, price, mg, br, beds, ba, h, blurb) in enumerate(L):
        inr = int(round(price * USD_TO_INR, -2))
        l = Listing(host_id=hosts[h].id, title=title, city=city, country=country, lat=lat, lng=lng, category=cat,
                    price_per_night=inr, cleaning_fee=int(round(inr * 0.2, -2)), max_guests=mg, bedrooms=br, beds=beds,
                    bathrooms=ba, description=f"{blurb} {EXTRA}")
        l.images = [ListingImage(url=url, position=k) for k, url in enumerate(photos_for(i, cat, PHOTO_SETS))]
        l.amenities = [am[n] for n in ["Wifi", "Kitchen"] + rnd.sample(AMENITIES[2:], rnd.randint(3, 7))]
        listings.append(l)
    db.add_all(listings)
    db.flush()

    today = date.today()
    for l in listings:
        for g in rnd.sample(guests[1:], rnd.randint(1, 3)):  # Demo Guest keeps an un-reviewed past stay
            if rnd.random() < 0.85:
                db.add(Review(listing_id=l.id, guest_id=g.id, rating=rnd.choice([4, 5, 5, 5, 4, 3]),
                              comment=rnd.choice(COMMENTS), created_at=datetime.now() - timedelta(days=rnd.randint(5, 300))))
        # a couple of existing future bookings so blocked dates are visible immediately
        start = today + timedelta(days=rnd.randint(5, 30))
        for _ in range(2):
            nights = rnd.randint(2, 5)
            ci, co = start, start + timedelta(days=nights)
            g = rnd.choice(guests[1:])
            q = services.quote(l, ci, co)
            db.add(Booking(listing_id=l.id, guest_id=g.id, check_in=ci, check_out=co, guests=min(2, l.max_guests),
                           nights=nights, subtotal=q["subtotal"], cleaning_fee=q["cleaning_fee"],
                           service_fee=q["service_fee"], total=q["total"]))
            start = co + timedelta(days=rnd.randint(3, 15))

    # Demo Guest: one completed stay (can leave a review), one upcoming trip, one wishlist
    demo = guests[0]
    for l, off, n in ((listings[0], -20, 3), (listings[6], 60, 4)):
        ci = today + timedelta(days=off)
        co = ci + timedelta(days=n)
        if services.is_available(db, l.id, ci, co):
            q = services.quote(l, ci, co)
            db.add(Booking(listing_id=l.id, guest_id=demo.id, check_in=ci, check_out=co, guests=2, nights=n,
                           subtotal=q["subtotal"], cleaning_fee=q["cleaning_fee"], service_fee=q["service_fee"],
                           total=q["total"]))
    for l in listings[:3]:
        db.add(Wishlist(user_id=demo.id, listing_id=l.id))
    db.commit()
