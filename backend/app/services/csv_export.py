"""CSV helpers shared by the admin exports (F19, F21, F22). Files open in Excel: a byte-order mark so
names read as UTF-8, dates written as ="8 Dec 2026" so Excel shows them as text instead of #####, and
typed text that starts like a formula prefixed with ' (CSV injection)."""
import csv
import io
from collections.abc import Iterable


def cell(value: str) -> str:
    return f"'{value}" if value[:1] in ("=", "+", "-", "@") else value


def as_text(value: str) -> str:
    return f'="{value}"'


def build(header: list[str], rows: Iterable[list]) -> str:
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(header)
    writer.writerows(rows)
    return "﻿" + out.getvalue()
