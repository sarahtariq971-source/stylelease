"""Administrator reports (F22, FR-062, FR-065, figure 5.6 "Generate Reports → Generating Reports").
Each generated report is saved as an ERD `Report` row (admin, type, date range, generated date); its
CSV export rebuilds the same numbers from the tables (toast #425)."""
from datetime import date, datetime, time, timedelta

from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import utcnow
from app.models import Report, User
from app.schemas.report import ReportIn, ReportOut
from app.services import csv_export
from app.services.report_builders import BUILDERS


def _bounds(start: date, end: date) -> tuple[datetime, datetime]:
    return datetime.combine(start, time.min), datetime.combine(end + timedelta(days=1), time.min)


def _parse(report: Report) -> tuple[date, date]:
    first, last = report.date_range.split("..")
    return date.fromisoformat(first), date.fromisoformat(last)


def _out(db: Session, report: Report) -> ReportOut:
    start, end = _parse(report)
    empty, stats, title, bars, head, rows = BUILDERS[report.report_type](db, *_bounds(start, end))
    return ReportOut(report_id=report.report_id, report_type=report.report_type, start=start, end=end,
                     generated_date=report.generated_date, empty=empty, stats=stats, chart_title=title,
                     bars=bars, head=head, rows=rows)


def generate(db: Session, admin: User, data: ReportIn) -> ReportOut:
    report = Report(admin_id=admin.user_id, report_type=data.report_type,
                    date_range=f"{data.start.isoformat()}..{data.end.isoformat()}", generated_date=utcnow())
    db.add(report)
    db.commit()
    return _out(db, report)


def get(db: Session, report_id: int) -> Report:
    report = db.get(Report, report_id)
    if report is None:
        raise ApiError(404, "NOT_FOUND", "This report does not exist.")
    return report


def file_name(report: Report) -> str:
    """bookings-nov-2026.csv as in toast #425, or with both days when the range is not one month."""
    start, end = _parse(report)
    whole_month = start.day == 1 and (end + timedelta(days=1)).day == 1 and start.month == end.month
    span = f"{start:%b-%Y}".lower() if whole_month else f"{start.isoformat()}-to-{end.isoformat()}"
    return f"{report.report_type}-{span}.csv"


def export_csv(db: Session, report: Report) -> str:
    """The summary tiles, the chart's figures and the table, as on the screen."""
    out = _out(db, report)
    lines = [[s.label, s.value, s.note] for s in out.stats] + [[]] + [[out.chart_title]]
    lines += [[b.label, b.value] for b in out.bars] + [[]] + [out.head]
    lines += [[csv_export.cell(c) for c in row] for row in out.rows]
    title = f"{report.report_type.capitalize()} report, {out.start:%d %b %Y} to {out.end:%d %b %Y}"
    return csv_export.build([title], lines)
