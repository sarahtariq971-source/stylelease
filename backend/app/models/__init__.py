"""All models, imported here so Alembic sees every table."""
from app.models.app_user import User
from app.models.availability import Availability
from app.models.body_measurement import BodyMeasurement
from app.models.booking import Booking
from app.models.clothing_listing import ClothingListing
from app.models.condition_photo import ConditionPhoto
from app.models.damage_report import DamageReport
from app.models.email_otp import EmailOtp
from app.models.listing_image import ListingImage
from app.models.listing_report import ListingReport
from app.models.notification import Notification
from app.models.payment import Payment
from app.models.report import Report
from app.models.review import Review

__all__ = ["User", "Availability", "BodyMeasurement", "Booking", "ClothingListing", "ConditionPhoto", "DamageReport",
           "EmailOtp", "ListingImage", "ListingReport", "Notification", "Payment", "Report", "Review"]
