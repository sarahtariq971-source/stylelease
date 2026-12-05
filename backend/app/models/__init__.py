"""All models, imported here so Alembic sees every table."""
from app.models.app_user import User
from app.models.body_measurement import BodyMeasurement
from app.models.email_otp import EmailOtp

__all__ = ["User", "BodyMeasurement", "EmailOtp"]
