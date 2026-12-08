"""StyleLease API: creates the app, CORS for the frontend only, error handlers, routers under /api,
and the reminder timer (D16) that runs while the server runs."""
import asyncio
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import (admin_bookings, admin_dashboard, admin_disputes, admin_listings, admin_reports,
                            admin_reviews, admin_users, auth, bookings, listing_reports, listings, notifications,
                            outfits, provider_dashboard, rentals, reviews, users)
from app.core.config import get_settings
from app.core.errors import install_error_handlers
from app.services.reminder_service import start_timer


@asynccontextmanager
async def lifespan(_: FastAPI):
    timer = asyncio.create_task(start_timer())
    yield
    timer.cancel()


app = FastAPI(title="StyleLease API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[get_settings().frontend_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
install_error_handlers(app)

api = APIRouter(prefix="/api")


@api.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


api.include_router(auth.router)
api.include_router(users.router)
api.include_router(listings.router)
api.include_router(outfits.router)
api.include_router(bookings.router)
api.include_router(rentals.router)
api.include_router(provider_dashboard.router)
api.include_router(admin_disputes.router)
api.include_router(admin_users.router)
api.include_router(admin_listings.router)
api.include_router(admin_bookings.router)
api.include_router(admin_dashboard.router)
api.include_router(admin_reports.router)
api.include_router(admin_reviews.router)
api.include_router(listing_reports.router)
api.include_router(notifications.router)
api.include_router(reviews.router)
app.include_router(api)
