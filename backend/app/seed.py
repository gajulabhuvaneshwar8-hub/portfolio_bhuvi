import logging
from sqlalchemy.orm import Session

from app.config import Settings
from app.models import AdminUser, Certification, Profile, Project, ResumeInfo, Skill
from app.security import hash_password

logger = logging.getLogger(__name__)

INITIAL_SKILLS = [
    ("Python", "Programming Languages", 1),
    ("Java", "Programming Languages", 2),
    ("C", "Programming Languages", 3),
    ("JavaScript", "Programming Languages", 4),
    ("Machine Learning", "Machine Learning", 1),
    ("Deep Learning", "Deep Learning", 1),
    ("CNN", "Deep Learning", 2),
    ("TensorFlow", "Frameworks and Libraries", 1),
    ("React.js", "Web Development", 1),
    ("HTML", "Web Development", 2),
    ("CSS", "Web Development", 3),
    ("FastAPI", "Frameworks and Libraries", 2),
    ("Git", "Developer Tools", 1),
    ("GitHub", "Developer Tools", 2),
    ("Jupyter Notebook", "Developer Tools", 3),
]

INITIAL_PROJECTS = [
    {
        "title": "ModelLab AI",
        "description": (
            "ML, CNN and RNN model training platform supporting dataset upload, "
            "interactive model training workflows, and real-time predictions."
        ),
        "technologies": ["React", "FastAPI", "Python", "Machine Learning", "CNN", "RNN"],
        "is_featured": True,
        "display_order": 1,
    },
    {
        "title": "AI Resume Analyzer and Job Matcher",
        "description": (
            "Intelligent resume analysis and job matching platform built with Python, React, "
            "FastAPI, and Machine Learning techniques to evaluate candidate-role alignment."
        ),
        "technologies": ["Python", "React", "FastAPI", "Machine Learning"],
        "is_featured": True,
        "display_order": 2,
    },
    {
        "title": "Cat vs Dog Image Classification",
        "description": (
            "Image classification system built using a convolutional neural network (CNN) "
            "with TensorFlow and Python for accurate binary visual recognition."
        ),
        "technologies": ["Python", "TensorFlow", "CNN", "Deep Learning"],
        "is_featured": True,
        "display_order": 3,
    },
]

INITIAL_CERTIFICATIONS = [
    {
        "title": "Kaggle Prompt Engineering",
        "issuer": "Kaggle",
        "description": "Completed structured training on prompt design, evaluation, and practical LLM workflows.",
        "display_order": 1,
    },
    {
        "title": "Machine Learning with Python",
        "issuer": "Technical Certification",
        "description": "Applied supervised and unsupervised machine learning pipelines using Python.",
        "display_order": 2,
    },
    {
        "title": "Introduction to Automations",
        "issuer": "Technical Certification",
        "description": "Foundational automation concepts, workflow orchestration, and scripting practices.",
        "display_order": 3,
    },
    {
        "title": "Idea-thon Achievement",
        "issuer": "Innovation & Engineering Challenge",
        "description": "Recognized for problem framing, technical ideation, and practical solution design.",
        "display_order": 4,
    },
]


def seed_database(db: Session, settings: Settings) -> None:
    # 1. Seed single authorized admin account if none exists
    existing_admin = db.query(AdminUser).first()
    if not existing_admin:
        password_hash = settings.ADMIN_PASSWORD_HASH.strip()
        if not password_hash and settings.ADMIN_PASSWORD:
            password_hash = hash_password(settings.ADMIN_PASSWORD)

        if not password_hash:
            if settings.is_production:
                raise RuntimeError(
                    "No admin user exists and neither ADMIN_PASSWORD_HASH nor ADMIN_PASSWORD is set."
                )
            logger.warning(
                "No ADMIN_PASSWORD or ADMIN_PASSWORD_HASH configured; admin login will remain disabled until configured."
            )
        else:
            admin = AdminUser(
                email=settings.ADMIN_EMAIL.strip().lower(),
                full_name=settings.ADMIN_FULL_NAME.strip(),
                password_hash=password_hash,
                is_active=True,
            )
            db.add(admin)
            db.flush()

    # 2. Seed Profile
    if not db.query(Profile).first():
        db.add(
            Profile(
                full_name="Gajula Bhuvaneshwar",
                title="Aspiring AI/ML Engineer",
                hero_intro=(
                    "I'm a Computer Science Engineering student passionate about Artificial Intelligence, "
                    "Machine Learning and Deep Learning. I enjoy building intelligent applications and "
                    "solving real-world problems using Python and modern technologies."
                ),
                about_bio=(
                    "I am a Computer Science Engineering student with a strong interest in Artificial "
                    "Intelligence, Machine Learning, and Deep Learning. I enjoy developing practical, "
                    "end-to-end software applications that pair trained models with clean backend APIs "
                    "and intuitive web interfaces, driven by continuous learning and rigorous problem-solving."
                ),
                availability="Open to AI/ML Internships & Engineering Roles",
                location="India",
            )
        )

    # 3. Seed Resume metadata row
    if not db.query(ResumeInfo).first():
        db.add(ResumeInfo())

    # 4. Seed initial Skills (only if table is empty)
    if db.query(Skill).count() == 0:
        for name, category, order in INITIAL_SKILLS:
            db.add(
                Skill(
                    name=name,
                    category=category,
                    display_order=order,
                    is_enabled=True,
                )
            )

    # 5. Seed initial Projects (only if table is empty)
    if db.query(Project).count() == 0:
        for proj in INITIAL_PROJECTS:
            db.add(
                Project(
                    title=proj["title"],
                    description=proj["description"],
                    technologies=proj["technologies"],
                    is_featured=proj["is_featured"],
                    display_order=proj["display_order"],
                )
            )

    # 6. Seed initial Certifications (only if table is empty)
    if db.query(Certification).count() == 0:
        for cert in INITIAL_CERTIFICATIONS:
            db.add(
                Certification(
                    title=cert["title"],
                    issuer=cert["issuer"],
                    description=cert["description"],
                    display_order=cert["display_order"],
                )
            )

    db.commit()
