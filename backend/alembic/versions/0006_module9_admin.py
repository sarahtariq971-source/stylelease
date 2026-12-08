"""Module 9 changes approved on 8 Dec 2026: app_user.registered_date (D9) and the listing_report
table (D13). Existing users get the migration time as their registered date. Earlier tables are
otherwise not touched.

Revision ID: 0006_module9_admin
Revises: 0005_reviews_notifications
Create Date: 2026-12-08
"""
from alembic import op
import sqlalchemy as sa

revision = "0006_module9_admin"
down_revision = "0005_reviews_notifications"
branch_labels = None
depends_on = None

TABLE_OPTS = {"mysql_engine": "InnoDB", "mysql_charset": "utf8mb4", "mysql_collate": "utf8mb4_unicode_ci"}


def upgrade() -> None:
    op.add_column("app_user", sa.Column("registered_date", sa.DateTime, nullable=True))
    op.execute("UPDATE app_user SET registered_date = UTC_TIMESTAMP()")
    op.alter_column("app_user", "registered_date", existing_type=sa.DateTime, nullable=False)
    op.create_table(
        "listing_report",
        sa.Column("listing_report_id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("listing_id", sa.Integer, sa.ForeignKey("clothing_listing.listing_id"), nullable=False),
        sa.Column("reporter_id", sa.Integer, sa.ForeignKey("app_user.user_id"), nullable=False),
        sa.Column("reason", sa.String(40), nullable=False),
        sa.Column("report_date", sa.DateTime, nullable=False),
        **TABLE_OPTS,
    )
    op.create_index("ix_listing_report_listing_id", "listing_report", ["listing_id"])


def downgrade() -> None:
    op.drop_table("listing_report")
    op.drop_column("app_user", "registered_date")
