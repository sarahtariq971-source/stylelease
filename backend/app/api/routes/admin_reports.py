"""/api/admin/reports: generate and export reports (F22, FR-062, FR-065, UC-09). Administrators only."""
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.api.deps import current_admin
from app.db.session import get_db
from app.models import User
from app.schemas.report import ReportIn, ReportOut
from app.services import report_service

router = APIRouter(prefix="/admin/reports", tags=["admin"])


@router.post("", response_model=ReportOut, status_code=201)
def generate_report(data: ReportIn, admin: User = Depends(current_admin), db: Session = Depends(get_db)) -> ReportOut:
    return report_service.generate(db, admin, data)


@router.get("/{report_id}/export.csv")
def export_report(report_id: int, admin: User = Depends(current_admin), db: Session = Depends(get_db)) -> Response:
    report = report_service.get(db, report_id)
    return Response(report_service.export_csv(db, report), media_type="text/csv",
                    headers={"Content-Disposition": f'attachment; filename="{report_service.file_name(report)}"'})
