from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.models import AdminUser, Certification, Profile, Project, ResumeInfo, Skill
from app.schemas import PortfolioResponse, ProfileOut, ProfileUpdate, ResumeOut
from app.security import get_current_admin
from app.storage import delete_upload_by_url, save_image_upload

router = APIRouter(prefix="/api", tags=["Portfolio & Profile"])


def _resume_to_out(resume: ResumeInfo | None) -> ResumeOut:
    if not resume or not resume.stored_filename:
        return ResumeOut(has_file=False)
    return ResumeOut(
        has_file=True,
        original_filename=resume.original_filename,
        file_size=resume.file_size,
        mime_type=resume.mime_type,
        updated_at=resume.updated_at,
    )


@router.get("/portfolio", response_model=PortfolioResponse)
def get_portfolio(db: Session = Depends(get_db)):
    profile = db.query(Profile).first()
    skills = (
        db.query(Skill)
        .filter(Skill.is_enabled.is_(True))
        .order_by(Skill.category.asc(), Skill.display_order.asc(), Skill.id.asc())
        .all()
    )
    projects = (
        db.query(Project)
        .order_by(Project.is_featured.desc(), Project.display_order.asc(), Project.id.asc())
        .all()
    )
    certifications = (
        db.query(Certification)
        .order_by(Certification.display_order.asc(), Certification.id.asc())
        .all()
    )
    resume = db.query(ResumeInfo).first()
    return PortfolioResponse(
        profile=profile,
        skills=skills,
        projects=projects,
        certifications=certifications,
        resume=_resume_to_out(resume),
    )


@router.get("/profile", response_model=ProfileOut)
def get_profile(db: Session = Depends(get_db)):
    profile = db.query(Profile).first()
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")
    return profile


@router.put("/profile", response_model=ProfileOut)
def update_profile(
    payload: ProfileUpdate,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    profile = db.query(Profile).first()
    if not profile:
        profile = Profile(**payload.model_dump(), updated_by_id=admin.id)
        db.add(profile)
    else:
        for key, value in payload.model_dump().items():
            setattr(profile, key, value)
        profile.updated_by_id = admin.id

    db.commit()
    db.refresh(profile)
    return profile


@router.post("/profile/avatar", response_model=ProfileOut)
async def upload_profile_avatar(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
    settings: Settings = Depends(get_settings),
):
    profile = db.query(Profile).first()
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")

    old_url = profile.avatar_url
    new_url = await save_image_upload(file, "profile", settings)
    profile.avatar_url = new_url
    profile.updated_by_id = admin.id
    db.commit()
    db.refresh(profile)

    if old_url:
        delete_upload_by_url(old_url, settings)
    return profile


@router.delete("/profile/avatar", response_model=ProfileOut)
def remove_profile_avatar(
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
    settings: Settings = Depends(get_settings),
):
    profile = db.query(Profile).first()
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found.")

    old_url = profile.avatar_url
    profile.avatar_url = None
    profile.updated_by_id = admin.id
    db.commit()
    db.refresh(profile)

    if old_url:
        delete_upload_by_url(old_url, settings)
    return profile
