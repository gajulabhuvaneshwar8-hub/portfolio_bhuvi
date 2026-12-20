from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AdminUser, Certification, ContactMessage, Project, ResumeInfo, Skill
from app.schemas import DashboardStatsOut
from app.security import get_current_admin

router = APIRouter(prefix="/api/admin", tags=["Admin Dashboard"])


@router.get("/stats", response_model=DashboardStatsOut)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    total_skills = db.query(Skill).count()
    enabled_skills = db.query(Skill).filter(Skill.is_enabled.is_(True)).count()
    total_projects = db.query(Project).count()
    featured_projects = db.query(Project).filter(Project.is_featured.is_(True)).count()
    total_certifications = db.query(Certification).count()
    unread_messages = db.query(ContactMessage).filter(ContactMessage.is_read.is_(False)).count()
    resume = db.query(ResumeInfo).first()

    return DashboardStatsOut(
        total_skills=total_skills,
        enabled_skills=enabled_skills,
        total_projects=total_projects,
        featured_projects=featured_projects,
        total_certifications=total_certifications,
        unread_messages=unread_messages,
        has_resume=bool(resume and resume.stored_filename),
    )
