from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.models import AdminUser, Certification
from app.schemas import CertificationCreate, CertificationOut, CertificationUpdate
from app.security import get_current_admin
from app.storage import delete_upload_by_url, save_image_upload

router = APIRouter(prefix="/api/certifications", tags=["Certifications"])


@router.get("", response_model=List[CertificationOut])
def list_certifications(db: Session = Depends(get_db)):
    return (
        db.query(Certification)
        .order_by(Certification.display_order.asc(), Certification.id.asc())
        .all()
    )


@router.post("", response_model=CertificationOut, status_code=status.HTTP_201_CREATED)
def create_certification(
    payload: CertificationCreate,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    cert = Certification(**payload.model_dump(), updated_by_id=admin.id)
    db.add(cert)
    db.commit()
    db.refresh(cert)
    return cert


@router.put("/{cert_id}", response_model=CertificationOut)
def update_certification(
    cert_id: int,
    payload: CertificationUpdate,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
):
    cert = db.query(Certification).filter(Certification.id == cert_id).first()
    if not cert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found."
        )

    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(cert, key, value)
    cert.updated_by_id = admin.id

    db.commit()
    db.refresh(cert)
    return cert


@router.delete("/{cert_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_certification(
    cert_id: int,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
    settings: Settings = Depends(get_settings),
):
    cert = db.query(Certification).filter(Certification.id == cert_id).first()
    if not cert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found."
        )

    old_image = cert.image_url
    db.delete(cert)
    db.commit()

    if old_image:
        delete_upload_by_url(old_image, settings)
    return None


@router.post("/{cert_id}/image", response_model=CertificationOut)
async def upload_certification_image(
    cert_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
    settings: Settings = Depends(get_settings),
):
    cert = db.query(Certification).filter(Certification.id == cert_id).first()
    if not cert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found."
        )

    old_image = cert.image_url
    new_url = await save_image_upload(file, "certifications", settings)
    cert.image_url = new_url
    cert.updated_by_id = admin.id
    db.commit()
    db.refresh(cert)

    if old_image:
        delete_upload_by_url(old_image, settings)
    return cert


@router.delete("/{cert_id}/image", response_model=CertificationOut)
def delete_certification_image(
    cert_id: int,
    db: Session = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
    settings: Settings = Depends(get_settings),
):
    cert = db.query(Certification).filter(Certification.id == cert_id).first()
    if not cert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found."
        )

    old_image = cert.image_url
    cert.image_url = None
    cert.updated_by_id = admin.id
    db.commit()
    db.refresh(cert)

    if old_image:
        delete_upload_by_url(old_image, settings)
    return cert
