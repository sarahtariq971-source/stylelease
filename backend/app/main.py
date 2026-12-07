"""StyleLease API: creates the app, CORS for the frontend only, error handlers, routers under /api."""
from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth, listings, outfits, users
from app.core.config import get_settings
from app.core.errors import install_error_handlers

app = FastAPI(title="StyleLease API")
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
app.include_router(api)
