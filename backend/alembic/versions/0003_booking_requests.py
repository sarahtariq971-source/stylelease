"""F10 booking requests: the Booking attributes approved on 7 Dec 2026 (D10): the customer's note,
the provider's reject reason and the customer's cancel reason.

Revision ID: 0003_booking_requests
Revises: 0002_module2_listings
Create Date: 2026-12-07
"""
from alembic import op
import sqlalchemy as sa

revision = "0003_booking_requests"
down_revision = "0002_module2_listings"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("booking", sa.Column("customer_note", sa.Text, nullable=True))
    op.add_column("booking", sa.Column("reject_reason", sa.String(255), nullable=True))
    op.add_column("booking", sa.Column("cancel_reason", sa.String(255), nullable=True))


def downgrade() -> None:
    op.drop_column("booking", "cancel_reason")
    op.drop_column("booking", "reject_reason")
    op.drop_column("booking", "customer_note")
