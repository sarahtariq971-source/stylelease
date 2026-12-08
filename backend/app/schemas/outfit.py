"""Responses for /api/outfits: what customers and guests see of active listings (F9, FR-024, UC-03).
Only public facts are returned: no provider email, phone, address or customer names."""
from app.models.enums import HandoverOption, ProviderType
from app.schemas.listing import DateRange, ImageOut
from app.schemas.review import Rating, ReviewOut
from app.schemas.rules import CamelModel


class OutfitCard(CamelModel):
    listing_id: int
    name: str
    rental_price: int
    provider_name: str
    cover_url: str | None
    # FR-055: the average of this outfit's reviews (F16).
    rating: Rating


class OutfitPage(CamelModel):
    items: list[OutfitCard]
    total: int
    page: int
    pages: int


class ProviderCard(CamelModel):
    user_id: int
    name: str
    provider_type: ProviderType | None
    city: str | None
    photo_url: str | None
    # Rentals that ended well (Completed or Review submitted, figure 5.6).
    completed_rentals: int
    # FR-055: the average over all reviews of this provider's outfits.
    rating: Rating


class OutfitDetail(CamelModel):
    listing_id: int
    name: str
    description: str
    category: str
    size: str
    color: str
    occasions: list[str]
    rental_price: int
    security_deposit: int
    handover_options: list[HandoverOption]
    delivery_fee: int | None
    images: list[ImageOut]
    provider: ProviderCard
    # #127: dates a customer cannot choose (booked or blocked by the provider), without saying why.
    unavailable: list[DateRange]
    rating: Rating
    # #448: only an Active outfit can be reported (figure 5.6, DECISIONS 8 Dec 2026).
    reportable: bool


class ProviderProfile(CamelModel):
    """#253 to #256 provider profile: details, the provider's live outfits and their reviews."""
    provider: ProviderCard
    about: str | None
    handover_options: list[HandoverOption]
    outfits: list[OutfitCard]
    reviews: list[ReviewOut]
