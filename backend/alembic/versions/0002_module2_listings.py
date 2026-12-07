"""Module 2 tables: clothing_listing, listing_image, availability, booking (ERD figure 5.4 plus
the ClothingListing attributes approved 6 Dec 2026, D5). Module 1 tables are not touched.

Revision ID: 0002_module2_listings
Revises: 0001_module1_accounts
Create Date: 2026-12-06
"""
from alembic import op
import sqlalchemy as sa

revision = "0002_module2_listings"
down_revision = "0001_module1_accounts"
branch_labels = None
depends_on = None

LISTING_STATUS = sa.Enum("DRAFT", "ACTIVE", "BOOKED", "FLAGGED", "REMOVED", name="listingstatus")
HANDOVER = sa.Enum("PICKUP", "DELIVERY", name="handoveroption")
BOOKING_STATUS = sa.Enum(
    "PENDING_APPROVAL", "ACCEPTED", "PAYMENT_PENDING", "CONFIRMED", "RENTAL_ACTIVE", "RETURNED",
    "DAMAGE_REPORTED", "DISPUTE_UNDER_REVIEW", "DISPUTE_RESOLVED", "COMPLETED", "REVIEW_SUBMITTED",
    "REJECTED", "CANCELLED", name="bookingstatus",
)
TABLE_OPTS = {"mysql_engine": "InnoDB", "mysql_charset": "utf8mb4", "mysql_collate": "utf8mb4_unicode_ci"}


def upgrade() -> None:
    op.create_table(
        "clothing_listing",
        sa.Column("listing_id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("provider_id", sa.Integer, sa.ForeignKey("app_user.user_id"), nullable=False),
        sa.Column("category", sa.String(40)),
        sa.Column("size", sa.String(10)),
        sa.Column("color", sa.String(30)),
        sa.Column("occasion", sa.String(255)),
        sa.Column("rental_price", sa.Integer),
        sa.Column("security_deposit", sa.Integer),
        sa.Column("name", sa.String(100)),
        sa.Column("description", sa.Text),
        sa.Column("listing_status", LISTING_STATUS, nullable=False),
        sa.Column("handover_options", sa.JSON),
        sa.Column("delivery_fee", sa.Integer),
        **TABLE_OPTS,
    )
    op.create_index("ix_clothing_listing_provider_id", "clothing_listing", ["provider_id"])
    op.create_table(
        "listing_image",
        sa.Column("listing_id", sa.Integer,
                  sa.ForeignKey("clothing_listing.listing_id", ondelete="CASCADE"), primary_key=True),
        sa.Column("image_no", sa.Integer, primary_key=True),
        sa.Column("image_path", sa.String(255), nullable=False),
        sa.Column("upload_date", sa.DateTime, nullable=False),
        **TABLE_OPTS,
    )
    op.create_table(
        "availability",
        sa.Column("listing_id", sa.Integer,
                  sa.ForeignKey("clothing_listing.listing_id", ondelete="CASCADE"), primary_key=True),
        sa.Column("slot_no", sa.Integer, primary_key=True),
        sa.Column("start_date", sa.Date, nullable=False),
        sa.Column("end_date", sa.Date, nullable=False),
        sa.Column("is_available", sa.Boolean, nullable=False),
        **TABLE_OPTS,
    )
    op.create_table(
        "booking",
        sa.Column("booking_id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("customer_id", sa.Integer, sa.ForeignKey("app_user.user_id"), nullable=False),
        sa.Column("listing_id", sa.Integer, sa.ForeignKey("clothing_listing.listing_id"), nullable=False),
        sa.Column("start_date", sa.Date, nullable=False),
        sa.Column("end_date", sa.Date, nullable=False),
        sa.Column("handover_option", HANDOVER, nullable=False),
        sa.Column("booking_status", BOOKING_STATUS, nullable=False),
        **TABLE_OPTS,
    )
    op.create_index("ix_booking_customer_id", "booking", ["customer_id"])
    op.create_index("ix_booking_listing_id", "booking", ["listing_id"])


def downgrade() -> None:
    op.drop_table("booking")
    op.drop_table("availability")
    op.drop_table("listing_image")
    op.drop_table("clothing_listing")
