"""One error shape for the whole API: {"detail": "...", "code": "..."} (docs/PHASE-1-PLAN.md, API)."""
from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic.alias_generators import to_camel
from sqlalchemy.exc import OperationalError
from starlette.exceptions import HTTPException as StarletteHTTPException


class ApiError(Exception):
    """`extra` carries numbers the screen shows, such as attempts left (#4) or seconds to wait (#5)."""

    def __init__(self, status: int, code: str, detail: str,
                 fields: dict[str, str] | None = None, extra: dict[str, int] | None = None):
        self.status, self.code, self.detail, self.fields, self.extra = status, code, detail, fields, extra


def _body(detail: str, code: str, fields: dict[str, str] | None = None,
          extra: dict[str, int] | None = None) -> dict:
    body: dict = {"detail": detail, "code": code, **(extra or {})}
    if fields:
        body["fields"] = fields
    return body


def install_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(ApiError)
    async def api_error(_: Request, exc: ApiError) -> JSONResponse:
        return JSONResponse(_body(exc.detail, exc.code, exc.fields, exc.extra), status_code=exc.status)

    @app.exception_handler(StarletteHTTPException)
    async def http_error(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        # Framework errors (unknown route, wrong method) use the same shape.
        code = HTTPStatus(exc.status_code).name
        return JSONResponse(_body(str(exc.detail), code), status_code=exc.status_code)

    @app.exception_handler(RequestValidationError)
    async def validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        # Field-level messages let the forms highlight each field (#20, #28).
        fields: dict[str, str] = {}
        for err in exc.errors():
            # A field left out reports its Python name; the frontend uses the camelCase JSON name.
            name = to_camel(str(err["loc"][-1])) if err.get("loc") else "body"
            fields.setdefault(name, str(err["msg"]).removeprefix("Value error, "))
        count = len(fields)
        detail = f"Please fix the {count} highlighted field{'s' if count != 1 else ''}."
        return JSONResponse(_body(detail, "VALIDATION_ERROR", fields), status_code=422)

    @app.exception_handler(OperationalError)
    async def database_down(_: Request, __: OperationalError) -> JSONResponse:
        # A stopped MySQL would otherwise be a bare 500 without CORS headers, which the browser
        # reports as "couldn't reach StyleLease"; this names the real problem.
        return JSONResponse(_body("The database is not running. Start MySQL in XAMPP and try again.",
                                  "DATABASE_UNAVAILABLE"), status_code=503)
