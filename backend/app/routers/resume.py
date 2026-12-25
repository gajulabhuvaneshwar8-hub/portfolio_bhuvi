import re
from urllib.parse import quote

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse, RedirectResponse
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.models import AdminUser, ResumeInfo
from app.schemas import ResumeOut
from app.security import get_current_admin
from app.storage import delete_resume_file, is_remote_url, save_resume_pdf

router = APIRouter(prefix="/api/resume", tags=["Resume"])


def _get_resume_record(db: Session) -> ResumeInfo | None:
    return db.query(ResumeInfo).first()


def _resolve_resume_location(resume: ResumeInfo | None, settings: Settings):
    if not resume or not resume.stored_filename:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No resume PDF has been uploaded yet.",
        )
    if is_remote_url(resume.stored_filename):
        return resume.stored_filename

    file_path = (settings.upload_path / "resume" / resume.stored_filename).resolve()
    if not file_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file could not be located on disk.",
        )
    return file_path


@router.get("", response_model=ResumeOut)
def get_resume_info(db: Session = Depends(get_db)):
    resume = _get_resume_record(db)
    if not resume or not resume.stored_filename:
        return ResumeOut(has_file=False)
    return ResumeOut(
        has_file=True,
        original_filename=resume.original_filename,
        file_size=resume.file_size,
        mime_type=resume.mime_type,
        updated_at=resume.updated_at,
    )


def _safe_pdf_filename(name: str | None) -> str:
    raw = name or "Gajula_Bhuvaneshwar_Resume.pdf"
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", raw).strip("._")
    if not cleaned:
        return "Gajula_Bhuvaneshwar_Resume.pdf"
    if not cleaned.lower().endswith(".pdf"):
        cleaned = f"{cleaned}.pdf"
    return cleaned[:120]


@router.get("/download")
def download_resume(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
):
    resume = _get_resume_record(db)
    location = _resolve_resume_location(resume, settings)
    filename = _safe_pdf_filename(resume.original_filename)
    if isinstance(location, str):
        sep = "&" if "?" in location else "?"
        return RedirectResponse(
            url=f"{location}{sep}download={quote(filename)}",
            status_code=status.HTTP_307_TEMPORARY_REDIRECT,
        )
    return FileResponse(
        path=location,
        media_type="application/pdf",
        filename=filename,
    )


@router.get("/view")
def view_resume(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
):
    resume = _get_resume_record(db)
    location = _resolve_resume_location(resume, settings)
    filename = _safe_pdf_filename(resume.original_filename)
    if isinstance(location, str):
        return RedirectResponse(
            url=location,
            status_code=status.HTTP_307_TEMPORARY_REDIRECT,
        )
    return FileResponse(
        path=location,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="{filename}"'},
    )


@router.post("", response_model=ResumeOut)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
    settings: Settings = Depends(get_settings),
):
    original_name, stored_name, size = await save_resume_pdf(file, settings)

    resume = _get_resume_record(db)
    old_stored = resume.stored_filename if resume else None

    if not resume:
        resume = ResumeInfo(
            original_filename=original_name,
            stored_filename=stored_name,
            file_size=size,
            mime_type="application/pdf",
            updated_by_id=admin.id,
        )
        db.add(resume)
    else:
        resume.original_filename = original_name
        resume.stored_filename = stored_name
        resume.file_size = size
        resume.mime_type = "application/pdf"
        resume.updated_by_id = admin.id

    db.commit()
    db.refresh(resume)

    if old_stored and old_stored != stored_name:
        delete_resume_file(old_stored, settings)

    return ResumeOut(
        has_file=True,
        original_filename=resume.original_filename,
        file_size=resume.file_size,
        mime_type=resume.mime_type,
        updated_at=resume.updated_at,
    )


@router.delete("", response_model=ResumeOut)
def delete_resume(
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
    settings: Settings = Depends(get_settings),
):
    resume = _get_resume_record(db)
    if not resume or not resume.stored_filename:
        return ResumeOut(has_file=False)

    old_stored = resume.stored_filename
    resume.original_filename = None
    resume.stored_filename = None
    resume.file_size = None
    resume.mime_type = None
    resume.updated_by_id = admin.id
    db.commit()

    delete_resume_file(old_stored, settings)
    return ResumeOut(has_file=False)
