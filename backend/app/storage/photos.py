"""D2: uploaded photos on the backend's local disk (backend/uploads/, never in git).

Files get random names and are checked by real content, not by their extension (SRDS 4.2).
"""
import io
import uuid
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, UnidentifiedImageError

from app.core.config import get_settings
from app.core.errors import ApiError

MAX_BYTES = 5 * 1024 * 1024
FORMATS = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp"}


@dataclass(frozen=True)
class PhotoRule:
    max_bytes: int
    formats: tuple[str, ...]
    too_large: str
    wrong_type: str


PROFILE_RULE = PhotoRule(MAX_BYTES, ("JPEG", "PNG", "WEBP"),
                         "This photo is larger than 5 MB. Choose a smaller one.", "Use a JPG, PNG or WebP photo.")
# F6 photos step (#277, toast #393): JPG or PNG, 8 MB each.
LISTING_RULE = PhotoRule(8 * 1024 * 1024, ("JPEG", "PNG"),
                         "Use JPG or PNG under 8 MB.", "Use JPG or PNG under 8 MB.")
MEDIA_TYPES = {"jpg": "image/jpeg", "png": "image/png", "webp": "image/webp"}


def _folder(kind: str) -> Path:
    folder = Path(get_settings().upload_dir) / kind
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def save_photo(kind: str, data: bytes, rule: PhotoRule = PROFILE_RULE) -> str:
    """Returns the stored file name. Raises 413 or 415 with a message for the screen."""
    if len(data) > rule.max_bytes:
        raise ApiError(413, "PHOTO_TOO_LARGE", rule.too_large)
    try:
        with Image.open(io.BytesIO(data)) as img:
            fmt = img.format
            img.verify()
        # verify() misses cut-off files; decoding the pixels proves the photo really opens.
        with Image.open(io.BytesIO(data)) as img:
            img.load()
    except (UnidentifiedImageError, OSError, SyntaxError, Image.DecompressionBombError):
        fmt = None
    if fmt not in rule.formats:
        raise ApiError(415, "PHOTO_TYPE", rule.wrong_type)
    name = f"{uuid.uuid4().hex}.{FORMATS[fmt]}"
    (_folder(kind) / name).write_bytes(data)
    return name


def photo_path(kind: str, name: str) -> Path | None:
    path = _folder(kind) / Path(name).name
    return path if path.is_file() else None


def delete_photo(kind: str, name: str | None) -> None:
    if name:
        path = photo_path(kind, name)
        if path:
            path.unlink()


def media_type(name: str) -> str:
    return MEDIA_TYPES.get(name.rsplit(".", 1)[-1], "application/octet-stream")
