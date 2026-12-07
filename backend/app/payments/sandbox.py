"""Built-in test gateway (D1, 7 Dec 2026), playing the external Payment Gateway of figure 5.5.8.

Only published test numbers are accepted, so a real card is never typed in; numbers are checked
and forgotten, never stored or logged (SRDS 4.2 item 7). An approved charge returns a signed
receipt; the booking side checks that signature and the amount before confirming (F11).
"""
import hmac
import secrets
from datetime import UTC, datetime, timedelta
from hashlib import sha256

import jwt

from app.core.config import get_settings
from app.core.errors import ApiError

# Test numbers shown on the payment page (#187 "Sandbox: use test card").
APPROVED = {"CARD": "4242424242424242", "WALLET": "03001234567"}
DECLINED = {"CARD": "4000000000000002", "WALLET": "03009999999"}
DECLINE_TEXT = {"CARD": "Your bank declined the card (insufficient funds). You were not charged. Try another card or method.",
                "WALLET": "The wallet payment was not approved. You were not charged. Try again or use a card."}
RECEIPT_MINUTES = 15


def _key() -> str:
    # A key of its own, derived from the server secret, so a login token can never pass as a receipt.
    return hmac.new(get_settings().jwt_secret.encode(), b"sandbox-gateway", sha256).hexdigest()


class SandboxGateway:
    name = "StyleLease test gateway"

    def charge(self, booking_id: int, amount: int, method: str, number: str) -> str:
        """figure 5.5.8 processPayment(rent, deposit): returns a signed receipt, or raises 402
        <<Payment Failed>> for the decline numbers."""
        number = "".join(number.split())
        if number == DECLINED.get(method):
            raise ApiError(402, "PAYMENT_DECLINED", DECLINE_TEXT[method])
        if number != APPROVED.get(method):
            raise ApiError(422, "NOT_A_TEST_NUMBER", "Test mode: use the test number shown below.",
                           fields={"number": "Use the test number"})
        now = datetime.now(UTC)
        claims = {"bid": booking_id, "amt": amount, "mth": method, "ref": f"TST-{secrets.token_hex(6).upper()}",
                  "iat": now, "exp": now + timedelta(minutes=RECEIPT_MINUTES)}
        return jwt.encode(claims, _key(), algorithm="HS256")

    def verify(self, receipt: str) -> dict | None:
        """The gateway callback check: None when the receipt is forged, changed or expired."""
        try:
            return jwt.decode(receipt, _key(), algorithms=["HS256"])
        except jwt.PyJWTError:
            return None

    def refund(self, booking_id: int, amount: int) -> str:
        # Test mode: refunds always succeed; the reference is for the screen only.
        return f"RFD-{booking_id}-{amount}"
