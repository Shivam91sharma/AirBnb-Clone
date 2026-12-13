import os, tempfile
os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/t.db"
from datetime import date, timedelta
from fastapi.testclient import TestClient
from app.main import app

def test_flow():
    with TestClient(app) as c:
        users = c.get("/api/users").json()
        guest = next(u for u in users if u["name"] == "Demo Guest")["id"]
        host = next(u for u in users if u["role"] == "host")["id"]
        G, H = {"X-User-Id": str(guest)}, {"X-User-Id": str(host)}

        page = c.get("/api/listings?page_size=5").json()
        assert page["total"] == 24 and len(page["items"]) == 5 and page["pages"] == 5
        assert len(c.get("/api/listings?location=goa").json()["items"]) == 1
        assert all(i["category"] == "Cabins" for i in c.get("/api/listings?category=Cabins").json()["items"])
        assert c.get("/api/listings?min_price=16000&max_price=24000").json()["total"] > 0
        assert c.get("/api/listings?sort=price_desc").json()["items"][0]["price_per_night"] == 41600

        d = c.get("/api/listings/4").json()
        assert d["host"]["name"] and d["booked_ranges"] and len(d["images"]) == 5

        # booking: free dates succeed, overlapping dates are rejected, adjacent dates allowed
        ci = date.today() + timedelta(days=200)
        body = {"listing_id": 4, "check_in": str(ci), "check_out": str(ci + timedelta(days=3)), "guests": 2}
        assert c.post("/api/bookings", json=body).status_code == 401
        r = c.post("/api/bookings", json=body, headers=G); assert r.status_code == 201, r.text
        assert r.json()["total"] > 0
        assert c.post("/api/bookings", json=body, headers=G).status_code == 409
        overlap = {**body, "check_in": str(ci + timedelta(days=2)), "check_out": str(ci + timedelta(days=5))}
        assert c.post("/api/bookings", json=overlap, headers=G).status_code == 409
        adjacent = {**body, "check_in": str(ci + timedelta(days=3)), "check_out": str(ci + timedelta(days=5))}
        assert c.post("/api/bookings", json=adjacent, headers=G).status_code == 201
        assert c.post("/api/bookings", json={**body, "guests": 99}, headers=G).status_code == 422
        assert c.post("/api/bookings", json={**body, "check_out": body["check_in"]}, headers=G).status_code == 422

        # availability search hides booked listing
        q = f"/api/listings?check_in={ci}&check_out={ci + timedelta(days=3)}&page_size=48"
        assert 4 not in [i["id"] for i in c.get(q).json()["items"]]

        trips = c.get("/api/bookings/me", headers=G).json()
        assert len(trips) >= 3 and any(t["can_review"] for t in trips)
        bid = next(t["id"] for t in trips if t["check_in"] == str(ci))
        assert c.post(f"/api/bookings/{bid}/cancel", headers=G).json()["status"] == "cancelled"
        assert 4 in [i["id"] for i in c.get(q).json()["items"]]  # cancelled dates free up

        # wishlist + reviews
        assert c.post("/api/wishlist/5/toggle", headers=G).json()["wishlisted"] is True
        assert any(i["id"] == 5 for i in c.get("/api/wishlist", headers=G).json())
        assert c.post("/api/listings/1/reviews", json={"rating": 5, "comment": "Loved it!"}, headers=G).status_code == 201

        # host CRUD + permissions
        new = {"title": "Test treehouse", "description": "A lovely treehouse among the oaks.", "city": "Pune",
               "country": "India", "category": "Cabins", "price_per_night": 99, "image_urls": ["https://x/y.jpg"],
               "amenities": ["Wifi", "Hammock"]}
        assert c.post("/api/host/listings", json=new, headers=G).status_code == 403
        made = c.post("/api/host/listings", json=new, headers=H); assert made.status_code == 201, made.text
        lid = made.json()["id"]
        assert c.put(f"/api/host/listings/{lid}", json={**new, "price_per_night": 120}, headers=H).json()["price_per_night"] == 120
        assert any(l["id"] == lid for l in c.get("/api/host/listings", headers=H).json())
        other = next(u["id"] for u in users if u["role"] == "host" and u["id"] != host)
        assert c.delete(f"/api/host/listings/{lid}", headers={"X-User-Id": str(other)}).status_code == 403
        assert c.delete(f"/api/host/listings/{lid}", headers=H).status_code == 204
        assert c.get(f"/api/listings/{lid}").status_code == 404
        assert c.get("/api/listings/meta/filters").json()["categories"]
