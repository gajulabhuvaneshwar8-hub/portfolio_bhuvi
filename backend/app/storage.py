import uuid
from pathlib import Path
from typing import Optional, Tuple

from fastapi import HTTPException, UploadFile, status

from app.config import Settings

ALLOWED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
ALLOWED_IMAGE_MIMES = {"image/png", "image/jpeg", "image/webp"}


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


async def save_image_upload(
    file: UploadFile,
    category: str,
    settings: Settings,
) -> str:
    if category not in {"projects", "certifications", "profile"}:
        raise ValueError("Invalid upload category.")

    ensure_upload_dirs(settings)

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

    filename = f"{uuid.uuid4().hex}{detected_ext}"
    dest = settings.upload_path / category / filename
    dest.write_bytes(data)

    return f"/uploads/{category}/{filename}"


async def save_resume_pdf(
    file: UploadFile,
    settings: Settings,
) -> Tuple[str, str, int]:
    ensure_upload_dirs(settings)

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
    dest = settings.upload_path / "resume" / stored_name
    dest.write_bytes(data)

    return original_name, stored_name, len(data)


def delete_upload_by_url(url_path: Optional[str], settings: Settings) -> None:
    if not url_path or not url_path.startswith("/uploads/"):
        return
    rel = url_path.removeprefix("/uploads/")
    target = (settings.upload_path / rel).resolve()
    upload_root = settings.upload_path.resolve()
    if upload_root in target.parents and target.is_file():
        target.unlink(missing_ok=True)


def delete_resume_file(stored_filename: Optional[str], settings: Settings) -> None:
    if not stored_filename:
        return
    target = (settings.upload_path / "resume" / stored_filename).resolve()
    resume_root = (settings.upload_path / "resume").resolve()
    if resume_root in target.parents and target.is_file():
        target.unlink(missing_ok=True)
