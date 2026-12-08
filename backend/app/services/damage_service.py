"""Damage reports and disputes (FR-050, FR-051, FR-064, UC-09, figure 5.5.10, figure 5.6 Damage
Reported → Dispute Under Review → Dispute Resolved → Completed). Amounts: D12, 7 Dec 2026."""
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.models import Booking, DamageReport, User
from app.models.enums import BookingStatus as S
from app.models.enums import DamageStatus, DepositStatus
from app.payments import gateway
from app.schemas.booking import DamageIn
from app.services import notification_service
from app.services.rental_service import sync_listing

OPEN = (S.DAMAGE_REPORTED, S.DISPUTE_UNDER_REVIEW)


def open_report(booking: Booking) -> DamageReport | None:
    return next((r for r in booking.damage_reports if r.status == DamageStatus.REPORTED), None)


def report(db: Session, user: User, booking: Booking, data: DamageIn) -> DamageReport:
    """#446 either side while the rental is active ("Damage reported"), or #311 the provider at the
    return check ("Damage found"). The deposit stays held."""
    provider = user.user_id == booking.listing.provider_id
    allowed = (S.RENTAL_ACTIVE, S.RETURNED) if provider else (S.RENTAL_ACTIVE,)
    if booking.booking_status not in allowed:
        raise ApiError(409, "WRONG_STATUS", "A problem can be reported during the rental, or by the provider at the return check.")
    deposit = booking.payment.deposit_amount
    claim = data.claim_amount if provider else 0
    if claim > deposit:
        raise ApiError(422, "VALIDATION_ERROR", f"Claim at most the deposit, PKR {deposit:,}.",
                       fields={"claimAmount": f"Up to PKR {deposit:,}"})
    damage = DamageReport(reported_by=user.user_id, description=data.description.strip(), claim_amount=claim,
                          status=DamageStatus.REPORTED)
    booking.damage_reports.append(damage)
    booking.booking_status = S.DAMAGE_REPORTED
    notification_service.damage_event(db, booking, "DAMAGE_REPORTED", by_provider=provider)
    db.commit()
    return damage


def respond(db: Session, user: User, booking: Booking, response: str) -> DamageReport:
    """#447: the other side's answer submits the report for admin review (figure 5.6 "Submit report")."""
    damage = open_report(booking)
    if booking.booking_status != S.DAMAGE_REPORTED or damage is None:
        raise ApiError(409, "WRONG_STATUS", "There is no damage report waiting for your response.")
    if damage.reported_by == user.user_id:
        raise ApiError(403, "OWN_REPORT", "The other side responds to your report.")
    damage.response = response.strip()
    booking.booking_status = S.DISPUTE_UNDER_REVIEW
    notification_service.damage_event(db, booking, "DAMAGE_RESPONSE",
                                      by_provider=damage.reported_by == booking.listing.provider_id)
    db.commit()
    return damage


def disputes(db: Session, resolved: bool) -> list[DamageReport]:
    """figure 5.5.10 viewReportedIssues() → fetchReports(); an empty list is "No reported issues"."""
    status = DamageStatus.RESOLVED if resolved else DamageStatus.REPORTED
    return list(db.scalars(select(DamageReport).where(DamageReport.status == status).order_by(DamageReport.damage_id.desc())))


def get(db: Session, damage_id: int, lock: bool = False) -> DamageReport:
    query = select(DamageReport).where(DamageReport.damage_id == damage_id)
    damage = db.scalar(query.with_for_update() if lock else query)
    if damage is None:
        raise ApiError(404, "NOT_FOUND", "Dispute not found.")
    return damage


def resolve(db: Session, admin: User, damage: DamageReport, provider_amount: int, resolution: str) -> DamageReport:
    """figure 5.5.10 resolveDispute(report, action) → updateRecords(): the admin splits the held
    deposit; the provider's share and the refund always add up to it (#360, #459)."""
    booking = damage.booking
    if damage.status != DamageStatus.REPORTED or booking.booking_status not in OPEN:
        raise ApiError(409, "ALREADY_RESOLVED", "This dispute is already resolved.")
    deposit = booking.payment.deposit_amount
    if not 0 <= provider_amount <= deposit:
        raise ApiError(422, "VALIDATION_ERROR", f"Give the provider from 0 to PKR {deposit:,}.",
                       fields={"providerAmount": f"0 to {deposit:,}"})
    refund = deposit - provider_amount
    if refund:
        gateway.refund(booking.booking_id, refund)
    booking.payment.deposit_status = DepositStatus.PARTLY_REFUNDED if provider_amount else DepositStatus.REFUNDED
    damage.provider_amount, damage.resolution = provider_amount, resolution.strip()
    damage.status, damage.resolved_by = DamageStatus.RESOLVED, admin.user_id
    # Dispute Resolved, and the deposit is settled in this same step, so the booking is Completed
    # (figure 5.6 "Admin resolves" → "Deposit settled"; D12).
    booking.booking_status = S.COMPLETED
    sync_listing(db, booking.listing)
    notification_service.damage_event(db, booking, "DISPUTE_RESOLVED", by_provider=False,
                                      to_provider=provider_amount, refund=refund)
    notification_service.booking_event(db, booking, "REVIEW_ASK")
    db.commit()
    return damage
