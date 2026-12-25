from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.middleware.base import BaseHTTPMiddleware

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.routers import admin, auth, certifications, contact, portfolio, projects, resume, skills
from app.seed import seed_database
from app.storage import ensure_upload_dirs

settings = get_settings()


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        if settings.is_production:
            response.headers.setdefault(
                "Strict-Transport-Security", "max-age=31536000; includeSubDomains"
            )
        # Allow configured frontend origins to embed the resume PDF preview, deny everywhere else
        if request.url.path == "/api/resume/view":
            allowed_ancestors = " ".join(["'self'", *settings.cors_origins_list])
            response.headers["Content-Security-Policy"] = f"frame-ancestors {allowed_ancestors}"
        else:
            response.headers.setdefault("X-Frame-Options", "DENY")
        return response


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings.validate_production_settings()
    if not settings.use_supabase_storage:
        ensure_upload_dirs(settings)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db, settings)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Gajula Bhuvaneshwar Portfolio API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None if settings.is_production else "/redoc",
)

app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

if not settings.use_supabase_storage:
    ensure_upload_dirs(settings)
    app.mount("/uploads", StaticFiles(directory=str(settings.upload_path)), name="uploads")

app.include_router(auth.router)
app.include_router(portfolio.router)
app.include_router(skills.router)
app.include_router(projects.router)
app.include_router(certifications.router)
app.include_router(resume.router)
app.include_router(contact.router)
app.include_router(admin.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok"}
