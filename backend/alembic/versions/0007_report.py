"""ERD `Report` (figure 5.4): an administrator generates 0..* reports (F22, FR-065). Exactly the ERD
columns; earlier tables are not touched.

Revision ID: 0007_report
Revises: 0006_module9_admin
Create Date: 2026-12-08
"""
from alembic import op
import sqlalchemy as sa

revision = "0007_report"
down_revision = "0006_module9_admin"
branch_labels = None
depends_on = None

TABLE_OPTS = {"mysql_engine": "InnoDB", "mysql_charset": "utf8mb4", "mysql_collate": "utf8mb4_unicode_ci"}


def upgrade() -> None:
    op.create_table(
        "report",
        sa.Column("report_id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("admin_id", sa.Integer, sa.ForeignKey("app_user.user_id"), nullable=False),
        sa.Column("report_type", sa.String(20), nullable=False),
        sa.Column("date_range", sa.String(30), nullable=False),
        sa.Column("generated_date", sa.DateTime, nullable=False),
        **TABLE_OPTS,
    )
    op.create_index("ix_report_admin_id", "report", ["admin_id"])


def downgrade() -> None:
    op.drop_table("report")
