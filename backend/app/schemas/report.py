"""Shapes for /api/admin/reports (F22, FR-062, FR-065, ERD `Report`, #367 to #378, toast #425)."""
from datetime import date, datetime
from typing import Literal

from pydantic import model_validator

from app.schemas.rules import CamelModel

ReportType = Literal["users", "listings", "bookings", "activity"]


class ReportIn(CamelModel):
    report_type: ReportType
    start: date
    end: date

    @model_validator(mode="after")
    def _range(self):
        if self.end < self.start:
            raise ValueError("The end date must be on or after the start date")
        if (self.end - self.start).days > 366:
            raise ValueError("Choose a range of one year or less")
        return self


class Stat(CamelModel):
    label: str
    value: str
    note: str


class Bar(CamelModel):
    label: str
    value: int


class ReportOut(CamelModel):
    report_id: int
    report_type: ReportType
    start: date
    end: date
    generated_date: datetime
    # #372 "No data": nothing happened in this range for this report.
    empty: bool
    stats: list[Stat]
    chart_title: str
    bars: list[Bar]
    head: list[str]
    rows: list[list[str]]
