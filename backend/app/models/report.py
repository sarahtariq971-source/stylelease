"""ERD `Report` (figure 5.4): a report an administrator generated (F22, FR-065). `date_range` holds
"YYYY-MM-DD..YYYY-MM-DD"; the report's numbers are rebuilt from the tables when exported."""
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Report(Base):
    __tablename__ = "report"

    report_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    admin_id: Mapped[int] = mapped_column(Integer, ForeignKey("app_user.user_id"), index=True)
    report_type: Mapped[str] = mapped_column(String(20))
    date_range: Mapped[str] = mapped_column(String(30))
    generated_date: Mapped[datetime] = mapped_column(DateTime)
