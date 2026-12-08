"""Module 8 tables: notification (with booking_id, approved 7 Dec 2026) and review (ERD figure 5.4).
Earlier tables are not touched.

Revision ID: 0005_reviews_notifications
Revises: 0004_module7_rentals
Create Date: 2026-12-07
"""
from alembic import op
import sqlalchemy as sa

revision = "0005_reviews_notifications"
down_revision = "0004_module7_rentals"
branch_labels = None
depends_on = None

TABLE_OPTS = {"mysql_engine": "InnoDB", "mysql_charset": "utf8mb4", "mysql_collate": "utf8mb4_unicode_ci"}


def upgrade() -> None:
    op.create_table(
        "notification",
        sa.Column("notification_id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("user_id", sa.Integer, sa.ForeignKey("app_user.user_id"), nullable=False),
        sa.Column("type", sa.String(40), nullable=False),
        sa.Column("message", sa.Text, nullable=False),
        sa.Column("sent_date", sa.DateTime, nullable=False),
        sa.Column("is_read", sa.Boolean, nullable=False),
        sa.Column("booking_id", sa.Integer, sa.ForeignKey("booking.booking_id")),
        **TABLE_OPTS,
    )
    op.create_index("ix_notification_user_id", "notification", ["user_id"])
    op.create_index("ix_notification_booking_id", "notification", ["booking_id"])
    op.create_table(
        "review",
        sa.Column("review_id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("booking_id", sa.Integer, sa.ForeignKey("booking.booking_id"), nullable=False, unique=True),
        sa.Column("rating", sa.Integer, nullable=False),
        sa.Column("comment", sa.Text, nullable=False),
        sa.Column("review_image", sa.String(255)),
        sa.Column("review_date", sa.DateTime, nullable=False),
        **TABLE_OPTS,
    )


def downgrade() -> None:
    op.drop_table("review")
    op.drop_table("notification")
