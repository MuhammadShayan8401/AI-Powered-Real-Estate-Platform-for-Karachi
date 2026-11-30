"""Listing photo storage on local disk. Swap save_image/delete_image for an S3-compatible client in production."""
import base64
import binascii
import re
import secrets
from pathlib import Path

from .config import get_settings

MAX_BYTES = 3 * 1024 * 1024
URL_PREFIX = "/uploads/"
_DATA_URL = re.compile(r"^data:(image/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$")
_EXT = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}


def upload_dir() -> Path:
    p = Path(get_settings().upload_dir)
    p.mkdir(parents=True, exist_ok=True)
    return p


def _sniff(raw: bytes) -> str | None:
    """Identify the real format from the file header, never from the claimed type."""
    if raw[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if raw[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        return "image/webp"
    return None


def decode_data_url(src: str) -> tuple[bytes, str]:
    """Returns (bytes, mime) or raises ValueError with a user-facing message."""
    m = _DATA_URL.match(src)
    if not m:
        raise ValueError("Images must be JPEG, PNG or WebP data URIs.")
    try:
        raw = base64.b64decode(m.group(2), validate=False)
    except (binascii.Error, ValueError):
        raise ValueError("Image data is not valid base64.")
    if not raw or len(raw) > MAX_BYTES:
        raise ValueError("Each image must be under 3 MB.")
    real = _sniff(raw)
    if real is None or real != m.group(1):
        raise ValueError("Image content does not match its declared type.")
    return raw, real


def save_image(raw: bytes, mime: str) -> str:
    name = f"{secrets.token_hex(16)}.{_EXT[mime]}"
    (upload_dir() / name).write_bytes(raw)
    return URL_PREFIX + name


def delete_image(url: str) -> None:
    if not url.startswith(URL_PREFIX):
        return
    name = url[len(URL_PREFIX):]
    if "/" in name or "\\" in name or name.startswith("."):
        return  # never touch anything outside the upload folder
    try:
        (upload_dir() / name).unlink(missing_ok=True)
    except OSError:
        pass


def persist(images: list[str]) -> list[str]:
    """Turns data URIs into stored files; keeps existing /uploads, /images and https references unchanged."""
    out = []
    for src in images:
        if src.startswith("data:"):
            raw, mime = decode_data_url(src)
            out.append(save_image(raw, mime))
        else:
            out.append(src)
    return out
