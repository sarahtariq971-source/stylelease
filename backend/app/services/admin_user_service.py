"""Administrators manage accounts (F19, FR-059, UC-09, figure 5.6 "Manage Users"). Roles are shown
but not changed: the team left role changes out (DECISIONS 8 Dec 2026). Account status moves only
ACTIVE <-> SUSPENDED (account_service). The suspend reason reaches the user as a Notification, not a
stored attribute (D18)."""
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import Booking, ClothingListing, ListingReport, User
from app.models.enums import AccountStatus, ListingStatus, Role
from app.schemas.admin_user import AdminUserDetail, AdminUserPage, AdminUserRow
from app.services import account_service, csv_export, notification_service
from app.services.booking_views import DONE, PAID
from app.services.listing_service import LIVE

PAGE_SIZE = 10
ROLE_NAMES = {Role.CUSTOMER: "Customer", Role.CLOTHING_PROVIDER: "Clothing provider",
              Role.ADMINISTRATOR: "Administrator"}


def _filtered(q: str | None, role: Role | None, status: AccountStatus | None):
    query = select(User)
    if q and q.strip():
        text = q.strip()
        query = query.where(or_(User.name.contains(text, autoescape=True), User.email.contains(text, autoescape=True),
                                User.phone.contains(text.replace(" ", ""), autoescape=True),
                                User.boutique_name.contains(text, autoescape=True)))
    if role:
        query = query.where(User.role == role)
    if status:
        query = query.where(User.account_status == status)
    return query


def _count(db: Session, query) -> int:
    return db.scalar(select(func.count()).select_from(query.subquery()))


def _as_customer(user_id: int, statuses):
    return select(Booking.booking_id).where(Booking.customer_id == user_id, Booking.booking_status.in_(statuses))


def _of_provider(user_id: int, statuses):
    return (select(Booking.booking_id).join(ClothingListing)
            .where(ClothingListing.provider_id == user_id, Booking.booking_status.in_(statuses)))


def _rentals(db: Session, user: User) -> int:
    if user.role == Role.CUSTOMER:
        return _count(db, _as_customer(user.user_id, PAID + DONE))
    if user.role == Role.CLOTHING_PROVIDER:
        return _count(db, _of_provider(user.user_id, PAID + DONE))
    return 0


def _row(db: Session, user: User) -> AdminUserRow:
    return AdminUserRow(user_id=user.user_id, name=user.name, email=user.email, role=user.role,
                        provider_type=user.provider_type, boutique_name=user.boutique_name, city=user.city,
                        registered_date=user.registered_date, rentals=_rentals(db, user),
                        account_status=user.account_status)


def search(db: Session, q: str | None, role: Role | None, status: AccountStatus | None, page: int) -> AdminUserPage:
    """#325, #329: newest accounts first, 10 a page."""
    query = _filtered(q, role, status)
    total = _count(db, query)
    pages = max(1, -(-total // PAGE_SIZE))
    rows = db.scalars(query.order_by(User.registered_date.desc(), User.user_id.desc())
                      .offset((page - 1) * PAGE_SIZE).limit(PAGE_SIZE))
    return AdminUserPage(items=[_row(db, u) for u in rows], total=total, page=page, pages=pages)


def get(db: Session, user_id: int, lock: bool = False) -> User:
    query = select(User).where(User.user_id == user_id)
    user = db.scalar(query.with_for_update() if lock else query)
    if user is None:
        raise ApiError(404, "NOT_FOUND", "This user does not exist.")
    return user


def detail(db: Session, user: User) -> AdminUserDetail:
    """#326: profile, role, status, rentals, listings and reports against the user's listings."""
    listings = select(ClothingListing.listing_id).where(ClothingListing.provider_id == user.user_id)
    reports = select(ListingReport.listing_report_id).join(
        ClothingListing, ClothingListing.listing_id == ListingReport.listing_id).where(
        ClothingListing.provider_id == user.user_id)
    return AdminUserDetail(
        **_row(db, user).model_dump(), phone=user.phone, location=user.location,
        rentals_as_customer=_count(db, _as_customer(user.user_id, PAID + DONE)),
        listings=_count(db, listings.where(ClothingListing.listing_status != ListingStatus.REMOVED)),
        live_listings=_count(db, listings.where(ClothingListing.listing_status.in_(LIVE))),
        reports_against=_count(db, reports))


def _not_self_or_admin(admin: User, user: User) -> None:
    if user.user_id == admin.user_id:
        raise ApiError(409, "OWN_ACCOUNT", "You cannot change your own account here.")
    if user.role == Role.ADMINISTRATOR:
        raise ApiError(409, "ADMIN_ACCOUNT", "Administrator accounts cannot be changed here.")


def suspend(db: Session, admin: User, user: User, reason: str) -> None:
    """#328, #457: the user cannot log in, open sessions stop (deps.current_user) and their outfits
    leave every customer query; rentals in progress continue (D18)."""
    _not_self_or_admin(admin, user)
    account_service.change_status(user, AccountStatus.SUSPENDED)
    notification_service.add(db, user.user_id, "ACCOUNT_SUSPENDED", f"Your account was suspended: {reason}")
    db.commit()


def reactivate(db: Session, admin: User, user: User) -> None:
    _not_self_or_admin(admin, user)
    account_service.change_status(user, AccountStatus.ACTIVE)
    notification_service.add(db, user.user_id, "ACCOUNT_REACTIVATED", "Your account is active again.")
    db.commit()


STATUS_NAMES = {AccountStatus.ACTIVE: "Active", AccountStatus.SUSPENDED: "Suspended",
                AccountStatus.PENDING_VERIFICATION: "Not verified"}


def export_csv(db: Session, q: str | None, role: Role | None, status: AccountStatus | None) -> str:
    """#325 "Export CSV": every user that matches the current search and filters (csv_export)."""
    users = db.scalars(_filtered(q, role, status).order_by(User.registered_date.desc(), User.user_id.desc()))
    return csv_export.build(
        ["User ID", "Name", "Email", "Role", "City", "Joined", "Rentals", "Status"],
        ([u.user_id, csv_export.cell(u.boutique_name or u.name), csv_export.cell(u.email), ROLE_NAMES[u.role],
          csv_export.cell(u.city or ""), csv_export.as_text(f"{u.registered_date.day} {u.registered_date:%b %Y}"),
          _rentals(db, u), STATUS_NAMES[u.account_status]] for u in users))
