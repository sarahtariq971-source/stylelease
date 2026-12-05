"""Profile, location, preferences, measurements and photo of the signed-in user (FR-005 to FR-008).

Users only ever read and change their own record (FR-004). Measurements and preferences live in
the user's first BodyMeasurement row (D7: preferences as JSON in preferred_style).
"""
from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import BodyMeasurement, User
from app.models.enums import ProviderType, Role
from app.schemas.user import LocationIn, Measurements, Preferences, ProfileUpdateIn, UserOut
from app.services.account_service import check_unique
from app.storage import photos

PHOTO_KIND = "profile"
PROVIDER_FIELDS = {"provider_type", "boutique_name", "about", "pickup_address", "handover_options"}


def to_out(user: User) -> UserOut:
    photo_url = f"/api/users/{user.user_id}/photo?v={user.profile_photo.split('.')[0]}" if user.profile_photo else None
    return UserOut(
        user_id=user.user_id, name=user.name, email=user.email, role=user.role, phone=user.phone,
        city=user.city, location=user.location,
        latitude=float(user.latitude) if user.latitude is not None else None,
        longitude=float(user.longitude) if user.longitude is not None else None,
        account_status=user.account_status, provider_type=user.provider_type,
        boutique_name=user.boutique_name, about=user.about, pickup_address=user.pickup_address,
        handover_options=user.handover_options, photo_url=photo_url,
    )


def update_profile(db: Session, user: User, data: ProfileUpdateIn) -> User:
    changes = data.model_dump(exclude_unset=True)
    if PROVIDER_FIELDS & changes.keys() and user.role != Role.CLOTHING_PROVIDER:
        raise ApiError(403, "PROVIDERS_ONLY", "Only clothing providers have boutique details.")
    for required in ("name", "phone", "city"):
        if required in changes and changes[required] is None:
            raise ApiError(422, "VALIDATION_ERROR", "Please fix the 1 highlighted field.",
                           fields={required: "This field is required"})
    if "phone" in changes:
        check_unique(db, None, changes["phone"], exclude_id=user.user_id)
    if "handover_options" in changes:
        if not changes["handover_options"]:
            raise ApiError(422, "VALIDATION_ERROR", "Please fix the 1 highlighted field.",
                           fields={"handoverOptions": "Choose at least one handover option"})
        changes["handover_options"] = list(dict.fromkeys(changes["handover_options"]))
    provider_type = changes.get("provider_type", user.provider_type)
    if "provider_type" in changes and provider_type is None:
        raise ApiError(422, "VALIDATION_ERROR", "Please fix the 1 highlighted field.",
                       fields={"providerType": "Choose individual or boutique"})
    for field, value in changes.items():
        setattr(user, field, value)
    if provider_type == ProviderType.BOUTIQUE and not user.boutique_name:
        raise ApiError(422, "VALIDATION_ERROR", "Please fix the 1 highlighted field.",
                       fields={"boutiqueName": "Enter your boutique name"})
    if provider_type == ProviderType.INDIVIDUAL:
        user.boutique_name = None
    db.commit()
    return user


def update_location(db: Session, user: User, data: LocationIn) -> User:
    user.location = data.location
    user.latitude = Decimal(f"{data.latitude:.6f}")
    user.longitude = Decimal(f"{data.longitude:.6f}")
    db.commit()
    return user


def _first_row(db: Session, user: User, create: bool) -> BodyMeasurement | None:
    row = db.get(BodyMeasurement, (user.user_id, 1))
    if row is None and create:
        row = BodyMeasurement(user_id=user.user_id, measurement_no=1)
        db.add(row)
    return row


def get_preferences(db: Session, user: User) -> Preferences:
    row = _first_row(db, user, create=False)
    return Preferences.model_validate(row.preferred_style or {}) if row else Preferences()


def save_preferences(db: Session, user: User, data: Preferences) -> Preferences:
    row = _first_row(db, user, create=True)
    row.preferred_style = data.model_dump(by_alias=True)
    db.commit()
    return data


def get_measurements(db: Session, user: User) -> Measurements:
    row = _first_row(db, user, create=False)
    if row is None:
        return Measurements()
    return Measurements(
        height=row.height,
        bust=float(row.bust) if row.bust is not None else None,
        waist=float(row.waist) if row.waist is not None else None,
        hips=float(row.hips) if row.hips is not None else None,
    )


def save_measurements(db: Session, user: User, data: Measurements) -> Measurements:
    """All values empty clears the measurements but keeps the preferences (#436)."""
    row = _first_row(db, user, create=True)
    row.height = data.height
    for field in ("bust", "waist", "hips"):
        value = getattr(data, field)
        setattr(row, field, Decimal(f"{value:.1f}") if value is not None else None)
    db.commit()
    return data


def save_photo(db: Session, user: User, data: bytes) -> User:
    name = photos.save_photo(PHOTO_KIND, data)
    old = user.profile_photo
    user.profile_photo = name
    db.commit()
    photos.delete_photo(PHOTO_KIND, old)
    return user
