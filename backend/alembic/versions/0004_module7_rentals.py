"""Module 7 tables: payment, condition_photo, damage_report (ERD figure 5.4, with the DamageReport
attributes approved on 7 Dec 2026, D12). Earlier tables are not touched.

Revision ID: 0004_module7_rentals
Revises: 0003_booking_requests
Create Date: 2026-12-07
"""
from alembic import op
import sqlalchemy as sa

revision = "0004_module7_rentals"
down_revision = "0003_booking_requests"
branch_labels = None
depends_on = None

TABLE_OPTS = {"mysql_engine": "InnoDB", "mysql_charset": "utf8mb4", "mysql_collate": "utf8mb4_unicode_ci"}


def upgrade() -> None:
    op.create_table(
        "payment",
        sa.Column("payment_id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("booking_id", sa.Integer, sa.ForeignKey("booking.booking_id"), nullable=False, unique=True),
        sa.Column("payment_method", sa.Enum("CARD", "WALLET", name="paymentmethod"), nullable=False),
        sa.Column("payment_date", sa.DateTime, nullable=False),
        sa.Column("rental_amount", sa.Integer, nullable=False),
        sa.Column("deposit_amount", sa.Integer, nullable=False),
        sa.Column("deposit_status", sa.Enum("HELD", "REFUNDED", "PARTLY_REFUNDED", name="depositstatus"), nullable=False),
        **TABLE_OPTS,
    )
    op.create_table(
        "condition_photo",
        sa.Column("booking_id", sa.Integer, sa.ForeignKey("booking.booking_id"), primary_key=True),
        sa.Column("photo_no", sa.Integer, primary_key=True),
        sa.Column("image_path", sa.String(255), nullable=False),
        sa.Column("photo_type", sa.Enum("BEFORE", "AFTER", name="phototype"), nullable=False),
        sa.Column("upload_date", sa.DateTime, nullable=False),
        **TABLE_OPTS,
    )
    op.create_table(
        "damage_report",
        sa.Column("damage_id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("booking_id", sa.Integer, sa.ForeignKey("booking.booking_id"), nullable=False),
        sa.Column("reported_by", sa.Integer, sa.ForeignKey("app_user.user_id"), nullable=False),
        sa.Column("description", sa.Text, nullable=False),
        sa.Column("status", sa.Enum("REPORTED", "RESOLVED", name="damagestatus"), nullable=False),
        sa.Column("resolution", sa.Text),
        sa.Column("resolved_by", sa.Integer, sa.ForeignKey("app_user.user_id")),
        sa.Column("claim_amount", sa.Integer, nullable=False),
        sa.Column("response", sa.Text),
        sa.Column("provider_amount", sa.Integer),
        **TABLE_OPTS,
    )
    op.create_index("ix_damage_report_booking_id", "damage_report", ["booking_id"])


def downgrade() -> None:
    op.drop_table("damage_report")
    op.drop_table("condition_photo")
    op.drop_table("payment")
