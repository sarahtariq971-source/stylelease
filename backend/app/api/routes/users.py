"""/api/users: the signed-in user's own profile, location, preferences, measurements, photo, password.

FR-005 to FR-009. Every route acts on the caller's own record only (FR-004); no route takes
another user's id except the public profile photo.
"""
from fastapi import APIRouter, Cookie, Depends, File, Response, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.api.deps import current_user
from app.api.session import remembered, start_session
from app.core.errors import ApiError
from app.db.session import get_db
from app.models import User
from app.schemas.auth import ChangePasswordIn, SessionOut
from app.schemas.user import LocationIn, Measurements, Preferences, ProfileUpdateIn, UserOut
from app.services import account_service, profile_service
from app.storage import photos

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserOut)
def get_me(user: User = Depends(current_user)) -> UserOut:
    return profile_service.to_out(user)


@router.patch("/me", response_model=UserOut)
def update_me(data: ProfileUpdateIn, user: User = Depends(current_user), db: Session = Depends(get_db)) -> UserOut:
    return profile_service.to_out(profile_service.update_profile(db, user, data))


@router.put("/me/location", response_model=UserOut)
def update_location(data: LocationIn, user: User = Depends(current_user),
                    db: Session = Depends(get_db)) -> UserOut:
    return profile_service.to_out(profile_service.update_location(db, user, data))


@router.get("/me/preferences", response_model=Preferences)
def get_preferences(user: User = Depends(current_user), db: Session = Depends(get_db)) -> Preferences:
    return profile_service.get_preferences(db, user)


@router.put("/me/preferences", response_model=Preferences)
def save_preferences(data: Preferences, user: User = Depends(current_user),
                     db: Session = Depends(get_db)) -> Preferences:
    return profile_service.save_preferences(db, user, data)


@router.get("/me/measurements", response_model=Measurements)
def get_measurements(user: User = Depends(current_user), db: Session = Depends(get_db)) -> Measurements:
    return profile_service.get_measurements(db, user)


@router.put("/me/measurements", response_model=Measurements)
def save_measurements(data: Measurements, user: User = Depends(current_user),
                      db: Session = Depends(get_db)) -> Measurements:
    return profile_service.save_measurements(db, user, data)


@router.post("/me/photo", response_model=UserOut)
async def upload_photo(photo: UploadFile = File(...), user: User = Depends(current_user),
                       db: Session = Depends(get_db)) -> UserOut:
    # Read one byte past the limit so an oversized file is refused without loading all of it.
    data = await photo.read(photos.MAX_BYTES + 1)
    return profile_service.to_out(profile_service.save_photo(db, user, data))


@router.get("/{user_id}/photo")
def get_photo(user_id: int, db: Session = Depends(get_db)) -> FileResponse:
    """D2: photos are served only through the API. Profile photos are public, like a storefront."""
    user = db.get(User, user_id)
    path = photos.photo_path(profile_service.PHOTO_KIND, user.profile_photo) if user and user.profile_photo else None
    if path is None:
        raise ApiError(404, "NOT_FOUND", "Photo not found.")
    return FileResponse(path, media_type=photos.media_type(path.name),
                        headers={"Cache-Control": "public, max-age=86400"})


@router.post("/me/password", response_model=SessionOut)
def change_password(data: ChangePasswordIn, response: Response, user: User = Depends(current_user),
                    sl_refresh: str | None = Cookie(default=None),
                    db: Session = Depends(get_db)) -> SessionOut:
    """FR-009 (#39, #40): this device gets a fresh session; every other session ends."""
    account_service.change_password(db, user, data.current_password, data.new_password)
    return start_session(response, user, remembered(sl_refresh))
