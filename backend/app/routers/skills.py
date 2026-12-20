from typing import List

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.models import AdminUser, Skill
from app.schemas import SkillCreate, SkillOut, SkillUpdate
from app.security import decode_access_token, get_current_admin

router = APIRouter(prefix="/api/skills", tags=["Skills"])


def _is_admin_request(request: Request, db: Session, settings: Settings) -> bool:
    token = request.cookies.get(settings.COOKIE_NAME)
    if not token:
        return False
    try:
        payload = decode_access_token(token, settings)
        admin_id = int(payload["sub"])
        admin = db.query(AdminUser).filter(AdminUser.id == admin_id, AdminUser.is_active.is_(True)).first()
        return admin is not None
    except Exception:
        return False


@router.get("", response_model=List[SkillOut])
def list_skills(
    request: Request,
    include_disabled: bool = False,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
):
    query = db.query(Skill)
    if not (include_disabled and _is_admin_request(request, db, settings)):
        query = query.filter(Skill.is_enabled.is_(True))
    return query.order_by(Skill.category.asc(), Skill.display_order.asc(), Skill.id.asc()).all()


@router.post("", response_model=SkillOut, status_code=status.HTTP_201_CREATED)
def create_skill(
    payload: SkillCreate,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    skill = Skill(**payload.model_dump(), updated_by_id=admin.id)
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return skill


@router.put("/{skill_id}", response_model=SkillOut)
def update_skill(
    skill_id: int,
    payload: SkillUpdate,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")

    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(skill, key, value)
    skill.updated_by_id = admin.id

    db.commit()
    db.refresh(skill)
    return skill


@router.delete("/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill(
    skill_id: int,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
    db.delete(skill)
    db.commit()
    return None
