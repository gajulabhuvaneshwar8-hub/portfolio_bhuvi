import logging
import uuid
from pathlib import Path
from typing import Optional, Tuple
from urllib.parse import quote

import httpx
from fastapi import HTTPException, UploadFile, status

from app.config import Settings

logger = logging.getLogger(__name__)

ALLOWED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
ALLOWED_IMAGE_MIMES = {"image/png", "image/jpeg", "image/webp"}
EXT_TO_MIME = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".webp": "image/webp",
}


def is_remote_url(value: Optional[str]) -> bool:
    return bool(value and value.lower().startswith(("https://", "http://")))


def _detect_image_type(header: bytes) -> Optional[str]:
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if header.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP":
        return ".webp"
    return None


def ensure_upload_dirs(settings: Settings) -> None:
    for sub in ("projects", "certifications", "profile", "resume"):
        (settings.upload_path / sub).mkdir(parents=True, exist_ok=True)


def _bucket_name(settings: Settings) -> str:
    return settings.SUPABASE_STORAGE_BUCKET.strip() or "portfolio-media"


def supabase_public_url(object_path: str, settings: Settings) -> str:
    bucket = quote(_bucket_name(settings), safe="")
    clean_path = quote(object_path.lstrip("/"), safe="/")
    return f"{settings.supabase_base_url}/storage/v1/object/public/{bucket}/{clean_path}"


def _supabase_object_api_url(object_path: str, settings: Settings) -> str:
    bucket = quote(_bucket_name(settings), safe="")
    clean_path = quote(object_path.lstrip("/"), safe="/")
    return f"{settings.supabase_base_url}/storage/v1/object/{bucket}/{clean_path}"


def _supabase_headers(settings: Settings, content_type: Optional[str] = None) -> dict:
    key = settings.SUPABASE_SERVICE_ROLE_KEY.strip()
    headers = {
        "Authorization": f"Bearer {key}",
        "apikey": key,
    }
    if content_type:
        headers["Content-Type"] = content_type
        headers["x-upsert"] = "true"
    return headers


def _extract_supabase_object_path(url_or_path: Optional[str], settings: Settings) -> Optional[str]:
    if not url_or_path or not settings.use_supabase_storage:
        return None
    bucket = quote(_bucket_name(settings), safe="")
    prefix = f"{settings.supabase_base_url}/storage/v1/object/public/{bucket}/"
    if url_or_path.startswith(prefix):
        return url_or_path.removeprefix(prefix)
    return None


async def _upload_to_supabase_async(
    object_path: str,
    data: bytes,
    content_type: str,
    settings: Settings,
) -> str:
    url = _supabase_object_api_url(object_path, settings)
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            url,
            headers=_supabase_headers(settings, content_type=content_type),
            content=data,
        )
    if resp.status_code not in {200, 201}:
        logger.error("Supabase Storage upload failed with status %s", resp.status_code)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to upload file to cloud storage.",
        )
    return supabase_public_url(object_path, settings)


def upload_bytes_to_supabase_sync(
    object_path: str,
    data: bytes,
    content_type: str,
    settings: Settings,
) -> str:
    """Upload bytes to Supabase Storage synchronously (for CLI migration utilities)."""
    url = _supabase_object_api_url(object_path, settings)
    with httpx.Client(timeout=30.0) as client:
        resp = client.post(
            url,
            headers=_supabase_headers(settings, content_type=content_type),
            content=data,
        )
    if resp.status_code not in {200, 201}:
        raise RuntimeError(f"Supabase Storage upload failed with status {resp.status_code}.")
    return supabase_public_url(object_path, settings)


def _delete_from_supabase_sync(object_path: str, settings: Settings) -> None:
    url = _supabase_object_api_url(object_path, settings)
    try:
        with httpx.Client(timeout=15.0) as client:
            resp = client.delete(url, headers=_supabase_headers(settings))
        if resp.status_code not in {200, 204, 404}:
            logger.warning("Supabase Storage delete returned status %s", resp.status_code)
    except httpx.HTTPError as exc:
        logger.warning("Supabase Storage delete error: %s", exc)


async def _validate_and_read_image(file: UploadFile, settings: Settings) -> Tuple[bytes, str, str]:
    original_name = file.filename or "image"
    ext = Path(original_name).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image format. Allowed types: PNG, JPG, JPEG, WEBP.",
        )

    if file.content_type and file.content_type.lower() not in ALLOWED_IMAGE_MIMES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image MIME type. Allowed: image/png, image/jpeg, image/webp.",
        )

    data = await file.read()
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image file is empty.",
        )

    if len(data) > settings.MAX_IMAGE_BYTES:
        max_mb = settings.MAX_IMAGE_BYTES // (1024 * 1024)
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image exceeds maximum size limit of {max_mb} MB.",
        )

    detected_ext = _detect_image_type(data[:16])
    if detected_ext is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File content does not match a valid PNG, JPEG, or WEBP image.",
        )

    return data, detected_ext, EXT_TO_MIME[detected_ext]


async def save_image_upload(
    file: UploadFile,
    category: str,
    settings: Settings,
) -> str:
    if category not in {"projects", "certifications", "profile"}:
        raise ValueError("Invalid upload category.")

    data, detected_ext, content_type = await _validate_and_read_image(file, settings)
    filename = f"{uuid.uuid4().hex}{detected_ext}"

    if settings.use_supabase_storage:
        return await _upload_to_supabase_async(
            f"{category}/{filename}",
            data,
            content_type,
            settings,
        )

    ensure_upload_dirs(settings)
    dest = settings.upload_path / category / filename
    dest.write_bytes(data)
    return f"/uploads/{category}/{filename}"


async def save_resume_pdf(
    file: UploadFile,
    settings: Settings,
) -> Tuple[str, str, int]:
    original_name = Path(file.filename or "resume.pdf").name
    ext = Path(original_name).suffix.lower()
    if ext != ".pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resume must be a PDF file (.pdf).",
        )

    if file.content_type and file.content_type.lower() not in {"application/pdf", "application/x-pdf"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid MIME type. Resume must be application/pdf.",
        )

    data = await file.read()
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded PDF file is empty.",
        )

    if len(data) > settings.MAX_RESUME_BYTES:
        max_mb = settings.MAX_RESUME_BYTES // (1024 * 1024)
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Resume PDF exceeds maximum size limit of {max_mb} MB.",
        )

    if not data.lstrip().startswith(b"%PDF-"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid PDF file header.",
        )

    stored_name = f"resume_{uuid.uuid4().hex}.pdf"

    if settings.use_supabase_storage:
        public_url = await _upload_to_supabase_async(
            f"resume/{stored_name}",
            data,
            "application/pdf",
            settings,
        )
        return original_name, public_url, len(data)

    ensure_upload_dirs(settings)
    dest = settings.upload_path / "resume" / stored_name
    dest.write_bytes(data)
    return original_name, stored_name, len(data)


def delete_upload_by_url(url_path: Optional[str], settings: Settings) -> None:
    if not url_path:
        return

    object_path = _extract_supabase_object_path(url_path, settings)
    if object_path:
        _delete_from_supabase_sync(object_path, settings)
        return

    if not url_path.startswith("/uploads/"):
        return
    rel = url_path.removeprefix("/uploads/")
    target = (settings.upload_path / rel).resolve()
    upload_root = settings.upload_path.resolve()
    if upload_root in target.parents and target.is_file():
        target.unlink(missing_ok=True)


def delete_resume_file(stored_filename: Optional[str], settings: Settings) -> None:
    if not stored_filename:
        return

    object_path = _extract_supabase_object_path(stored_filename, settings)
    if object_path:
        _delete_from_supabase_sync(object_path, settings)
        return

    if is_remote_url(stored_filename):
        return

    target = (settings.upload_path / "resume" / stored_filename).resolve()
    resume_root = (settings.upload_path / "resume").resolve()
    if resume_root in target.parents and target.is_file():
        target.unlink(missing_ok=True)
