import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from .database import Base, SessionLocal, engine
from .models import Listing
from .routers import bookings, host, listings, users, wishlist
from .seed import seed


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        if not db.scalar(select(func.count()).select_from(Listing)):
            seed(db)  # hosted free tiers wipe the disk, so re-seed on boot
    yield


app = FastAPI(title="Airbnb Clone API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("CORS_ORIGINS", "*").split(","),
                   allow_methods=["*"], allow_headers=["*"])
for r in (users.router, listings.router, bookings.router, host.router, wishlist.router):
    app.include_router(r)


@app.get("/api/health")
def health():
    return {"status": "ok"}
