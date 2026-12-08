"""Paying rent and the refundable deposit (FR-045, FR-046, UC-07 steps 6 to 8, figure 5.5.8
processPayment → Payment Failed / Payment Success → confirmBooking, figure 5.6 Accepted → Payment
Pending → Confirmed). The amount always comes from the server, never from the browser (F11)."""
from datetime import date

from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import utcnow
from app.models import Booking, Payment, User
from app.models.enums import BookingStatus, DepositStatus, PaymentMethod
from app.payments import gateway
from app.schemas.booking import ChargeIn
from app.services import notification_service
from app.services.booking_views import amounts
from app.services.rental_service import sync_listing


def _customer_only(customer: User, booking: Booking) -> None:
    if booking.customer_id != customer.user_id:
        raise ApiError(403, "NOT_YOUR_BOOKING", "Only the customer who booked can pay.")


def start(db: Session, customer: User, booking: Booking) -> Booking:
    """figure 5.6 "Proceed to payment": Accepted → Payment Pending (opening the page again is fine)."""
    _customer_only(customer, booking)
    if booking.booking_status not in (BookingStatus.ACCEPTED, BookingStatus.PAYMENT_PENDING):
        raise ApiError(409, "WRONG_STATUS", "This booking can't be paid now. Refresh to see its current status.")
    if booking.start_date <= date.today():
        raise ApiError(409, "DATES_PASSED", "The rental start date has passed, so this booking can't be paid.")
    booking.booking_status = BookingStatus.PAYMENT_PENDING
    db.commit()
    return booking


def charge(db: Session, customer: User, booking: Booking, data: ChargeIn) -> str:
    """Hands the payment to the gateway with the server's total; a decline (402) leaves the booking
    in Payment Pending (figure 5.6 "Payment failed" loop, #190)."""
    _customer_only(customer, booking)
    if booking.booking_status != BookingStatus.PAYMENT_PENDING:
        raise ApiError(409, "WRONG_STATUS", "Open the payment page again to pay for this booking.")
    if data.method == PaymentMethod.CARD and not (data.expiry and data.cvc):
        raise ApiError(422, "VALIDATION_ERROR", "Enter the card's expiry and CVC.",
                       fields={"expiry": "Required", "cvc": "Required"})
    return gateway.charge(booking.booking_id, amounts(booking.listing, booking).total, data.method, data.number)


def confirm(db: Session, customer: User, booking: Booking, receipt: str) -> Booking:
    """figure 5.5.8 <<Payment Success>> → confirmBooking(): the receipt must be genuine and for this
    booking and amount; then the payment is recorded with the deposit HELD (D11) and the listing
    is Booked (figure 5.6 "Rental confirmed")."""
    _customer_only(customer, booking)
    claims = gateway.verify(receipt)
    owed = amounts(booking.listing, booking)
    if claims is None or claims["bid"] != booking.booking_id or claims["amt"] != owed.total:
        raise ApiError(400, "RECEIPT_INVALID", "The payment couldn't be verified. You weren't charged; try again.")
    if booking.booking_status != BookingStatus.PAYMENT_PENDING or booking.payment is not None:
        raise ApiError(409, "WRONG_STATUS", "This booking is already paid or can't be paid now.")
    booking.payment = Payment(payment_method=PaymentMethod(claims["mth"]), payment_date=utcnow(),
                              rental_amount=owed.rent + owed.delivery_fee, deposit_amount=owed.deposit,
                              deposit_status=DepositStatus.HELD)
    booking.booking_status = BookingStatus.CONFIRMED
    sync_listing(db, booking.listing)
    notification_service.booking_event(db, booking, "BOOKING_CONFIRMED")
    notification_service.booking_event(db, booking, "BOOKING_PAID")
    db.commit()
    return booking
