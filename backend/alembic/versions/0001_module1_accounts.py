"""Module 1 tables: app_user, body_measurement, email_otp (ERD figure 5.4 plus the SRDS changes approved 4 Dec 2026).

Revision ID: 0001_module1_accounts
Revises:
Create Date: 2026-12-04
"""
from alembic import op
import sqlalchemy as sa

revision = "0001_module1_accounts"
down_revision = None
branch_labels = None
depends_on = None

ROLE = sa.Enum("CUSTOMER", "CLOTHING_PROVIDER", "ADMINISTRATOR", name="role")
STATUS = sa.Enum("PENDING_VERIFICATION", "ACTIVE", "SUSPENDED", name="accountstatus")
PROVIDER_TYPE = sa.Enum("INDIVIDUAL", "BOUTIQUE", name="providertype")
PURPOSE = sa.Enum("VERIFY_EMAIL", "RESET_PASSWORD", name="otppurpose")
TABLE_OPTS = {"mysql_engine": "InnoDB", "mysql_charset": "utf8mb4", "mysql_collate": "utf8mb4_unicode_ci"}


def upgrade() -> None:
    op.create_table(
        "app_user",
        sa.Column("user_id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("email", sa.String(254), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("role", ROLE, nullable=False),
        sa.Column("phone", sa.String(11), nullable=False, unique=True),
        sa.Column("location", sa.String(255)),
        sa.Column("account_status", STATUS, nullable=False),
        sa.Column("city", sa.String(60)),
        sa.Column("profile_photo", sa.String(255)),
        sa.Column("provider_type", PROVIDER_TYPE),
        sa.Column("boutique_name", sa.String(100)),
        sa.Column("about", sa.Text),
        sa.Column("pickup_address", sa.String(255)),
        sa.Column("handover_options", sa.JSON),
        sa.Column("latitude", sa.Numeric(9, 6)),
        sa.Column("longitude", sa.Numeric(9, 6)),
        **TABLE_OPTS,
    )
    op.create_table(
        "body_measurement",
        sa.Column("user_id", sa.Integer,
                  sa.ForeignKey("app_user.user_id", ondelete="CASCADE"), primary_key=True),
        sa.Column("measurement_no", sa.Integer, primary_key=True),
        sa.Column("height", sa.SmallInteger),
        sa.Column("bust", sa.Numeric(4, 1)),
        sa.Column("waist", sa.Numeric(4, 1)),
        sa.Column("hips", sa.Numeric(4, 1)),
        sa.Column("preferred_style", sa.JSON),
        **TABLE_OPTS,
    )
    op.create_table(
        "email_otp",
        sa.Column("otp_id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("user_id", sa.Integer,
                  sa.ForeignKey("app_user.user_id", ondelete="CASCADE"), nullable=False),
        sa.Column("purpose", PURPOSE, nullable=False),
        sa.Column("code_hash", sa.String(64), nullable=False),
        sa.Column("expires_at", sa.DateTime, nullable=False),
        sa.Column("attempts", sa.SmallInteger, nullable=False, server_default="0"),
        sa.Column("send_count", sa.SmallInteger, nullable=False, server_default="1"),
        sa.Column("last_sent_at", sa.DateTime, nullable=False),
        sa.Column("used_at", sa.DateTime),
        **TABLE_OPTS,
    )
    op.create_index("ix_email_otp_user_purpose", "email_otp", ["user_id", "purpose"])


def downgrade() -> None:
    op.drop_table("email_otp")
    op.drop_table("body_measurement")
    op.drop_table("app_user")
