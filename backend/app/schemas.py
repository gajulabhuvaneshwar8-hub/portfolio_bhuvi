from datetime import datetime
from typing import List, Optional
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


SKILL_CATEGORIES = [
    "Programming Languages",
    "Machine Learning",
    "Deep Learning",
    "Web Development",
    "Frameworks and Libraries",
    "Developer Tools",
]


def _validate_http_url(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    stripped = value.strip()
    if not stripped:
        return None
    parsed = urlparse(stripped)
    if parsed.scheme.lower() not in {"http", "https"} or not parsed.netloc:
        raise ValueError("URL must start with http:// or https:// and include a valid host.")
    return stripped


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=256)


class AdminUserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    is_active: bool
    last_login_at: Optional[datetime] = None


class ProfileBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    title: str = Field(..., min_length=2, max_length=160)
    hero_intro: str = Field(..., min_length=10, max_length=1000)
    about_bio: str = Field(..., min_length=10, max_length=3000)
    availability: str = Field(default="Open to AI/ML Opportunities", min_length=2, max_length=160)
    location: Optional[str] = Field(default=None, max_length=120)
    email: Optional[EmailStr] = None
    github_url: Optional[str] = Field(default=None, max_length=500)
    linkedin_url: Optional[str] = Field(default=None, max_length=500)

    @field_validator("email", mode="before")
    @classmethod
    def empty_email_to_none(cls, v):
        if isinstance(v, str) and not v.strip():
            return None
        return v

    @field_validator("github_url", "linkedin_url")
    @classmethod
    def validate_urls(cls, v: Optional[str]) -> Optional[str]:
        return _validate_http_url(v)


class ProfileUpdate(ProfileBase):
    pass


class ProfileOut(ProfileBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    avatar_url: Optional[str] = None
    updated_at: datetime


class SkillBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    category: str = Field(..., min_length=2, max_length=100)
    display_order: int = Field(default=0, ge=0, le=10000)
    is_enabled: bool = True

    @field_validator("name", "category")
    @classmethod
    def strip_text(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class SkillCreate(SkillBase):
    pass


class SkillUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    category: Optional[str] = Field(default=None, min_length=2, max_length=100)
    display_order: Optional[int] = Field(default=None, ge=0, le=10000)
    is_enabled: Optional[bool] = None

    @field_validator("name", "category")
    @classmethod
    def strip_optional(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class SkillOut(SkillBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class ProjectBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=160)
    description: str = Field(..., min_length=10, max_length=3000)
    technologies: List[str] = Field(default_factory=list, max_length=30)
    github_url: Optional[str] = Field(default=None, max_length=500)
    live_demo_url: Optional[str] = Field(default=None, max_length=500)
    is_featured: bool = False
    display_order: int = Field(default=0, ge=0, le=10000)

    @field_validator("title", "description")
    @classmethod
    def clean_strings(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned

    @field_validator("technologies")
    @classmethod
    def clean_technologies(cls, v: List[str]) -> List[str]:
        seen = []
        for item in v:
            t = item.strip()
            if t and t not in seen:
                seen.append(t[:60])
        return seen

    @field_validator("github_url", "live_demo_url")
    @classmethod
    def validate_project_urls(cls, v: Optional[str]) -> Optional[str]:
        return _validate_http_url(v)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=160)
    description: Optional[str] = Field(default=None, min_length=10, max_length=3000)
    technologies: Optional[List[str]] = Field(default=None, max_length=30)
    github_url: Optional[str] = Field(default=None, max_length=500)
    live_demo_url: Optional[str] = Field(default=None, max_length=500)
    is_featured: Optional[bool] = None
    display_order: Optional[int] = Field(default=None, ge=0, le=10000)

    @field_validator("github_url", "live_demo_url")
    @classmethod
    def validate_urls(cls, v: Optional[str]) -> Optional[str]:
        return _validate_http_url(v)

    @field_validator("technologies")
    @classmethod
    def clean_technologies(cls, v: Optional[List[str]]) -> Optional[List[str]]:
        if v is None:
            return None
        seen = []
        for item in v:
            t = item.strip()
            if t and t not in seen:
                seen.append(t[:60])
        return seen


class ProjectOut(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    image_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class CertificationBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    issuer: Optional[str] = Field(default=None, max_length=160)
    issue_date: Optional[str] = Field(default=None, max_length=60)
    description: Optional[str] = Field(default=None, max_length=1500)
    credential_url: Optional[str] = Field(default=None, max_length=500)
    display_order: int = Field(default=0, ge=0, le=10000)

    @field_validator("title")
    @classmethod
    def clean_title(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Title cannot be blank.")
        return cleaned

    @field_validator("credential_url")
    @classmethod
    def validate_cert_url(cls, v: Optional[str]) -> Optional[str]:
        return _validate_http_url(v)


class CertificationCreate(CertificationBase):
    pass


class CertificationUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=200)
    issuer: Optional[str] = Field(default=None, max_length=160)
    issue_date: Optional[str] = Field(default=None, max_length=60)
    description: Optional[str] = Field(default=None, max_length=1500)
    credential_url: Optional[str] = Field(default=None, max_length=500)
    display_order: Optional[int] = Field(default=None, ge=0, le=10000)

    @field_validator("credential_url")
    @classmethod
    def validate_cert_url(cls, v: Optional[str]) -> Optional[str]:
        return _validate_http_url(v)


class CertificationOut(CertificationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    image_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class ResumeOut(BaseModel):
    has_file: bool
    original_filename: Optional[str] = None
    file_size: Optional[int] = None
    mime_type: Optional[str] = None
    updated_at: Optional[datetime] = None


class ContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(..., min_length=3, max_length=200)
    message: str = Field(..., min_length=10, max_length=4000)

    @field_validator("name", "subject", "message")
    @classmethod
    def clean_fields(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class ContactOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    subject: str
    message: str
    is_read: bool
    created_at: datetime


class PortfolioResponse(BaseModel):
    profile: Optional[ProfileOut]
    skills: List[SkillOut]
    projects: List[ProjectOut]
    certifications: List[CertificationOut]
    resume: ResumeOut


class DashboardStatsOut(BaseModel):
    total_skills: int
    enabled_skills: int
    total_projects: int
    featured_projects: int
    total_certifications: int
    unread_messages: int
    has_resume: bool
