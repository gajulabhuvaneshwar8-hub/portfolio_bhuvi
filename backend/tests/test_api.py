import os
import tempfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Configure isolated test environment BEFORE importing app modules
_TEST_DIR = Path(tempfile.mkdtemp(prefix="portfolio_test_"))
os.environ["ENVIRONMENT"] = "development"
os.environ["DATABASE_URL"] = f"sqlite:///{(_TEST_DIR / 'test.db').as_posix()}"
os.environ["UPLOAD_DIR"] = str(_TEST_DIR / "uploads")
os.environ["SECRET_KEY"] = "test-secret-key-at-least-32-chars-long-12345"
os.environ["ADMIN_EMAIL"] = "admin@bhuvaneshwar.dev"
os.environ["ADMIN_PASSWORD"] = "StrongTestPass!2026"
os.environ["COOKIE_SECURE"] = "false"

from app.config import get_settings  # noqa: E402

get_settings.cache_clear()

from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def _login_admin(client: TestClient):
    res = client.post(
        "/api/auth/login",
        json={"email": "admin@bhuvaneshwar.dev", "password": "StrongTestPass!2026"},
    )
    assert res.status_code == 200
    assert "portfolio_admin_session" in res.cookies
    return res


def test_public_read_only_portfolio_and_seeded_data(client: TestClient):
    res = client.get("/api/portfolio")
    assert res.status_code == 200
    data = res.json()

    assert data["profile"]["full_name"] == "Gajula Bhuvaneshwar"
    assert data["profile"]["title"] == "Aspiring AI/ML Engineer"
    assert (
        data["profile"]["hero_intro"]
        == "I'm a Computer Science Engineering student passionate about Artificial Intelligence, Machine Learning and Deep Learning. I enjoy building intelligent applications and solving real-world problems using Python and modern technologies."
    )
    assert len(data["skills"]) == 15
    assert len(data["projects"]) == 3
    assert {p["title"] for p in data["projects"]} == {
        "ModelLab AI",
        "AI Resume Analyzer and Job Matcher",
        "Cat vs Dog Image Classification",
    }
    assert len(data["certifications"]) == 4
    # Ensure no invented project URLs
    for proj in data["projects"]:
        assert proj["github_url"] is None
        assert proj["live_demo_url"] is None


def test_no_public_registration_endpoint(client: TestClient):
    for path in ("/api/auth/register", "/api/auth/signup", "/api/users"):
        res = client.post(path, json={"email": "attacker@evil.com", "password": "password123"})
        assert res.status_code in {404, 405}


def test_unauthenticated_mutations_are_blocked(client: TestClient):
    client.cookies.clear()

    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/admin/stats").status_code == 401
    assert client.get("/api/contact").status_code == 401

    assert (
        client.post(
            "/api/skills",
            json={"name": "Rust", "category": "Programming Languages", "display_order": 9},
        ).status_code
        == 401
    )
    assert client.put("/api/skills/1", json={"name": "Hacked"}).status_code == 401
    assert client.delete("/api/skills/1").status_code == 401

    assert (
        client.post(
            "/api/projects",
            json={"title": "Fake", "description": "Unauthorized project creation attempt"},
        ).status_code
        == 401
    )
    assert client.put("/api/projects/1", json={"title": "Hacked"}).status_code == 401
    assert client.delete("/api/projects/1").status_code == 401

    assert (
        client.post(
            "/api/certifications",
            json={"title": "Fake Cert"},
        ).status_code
        == 401
    )
    assert client.put("/api/certifications/1", json={"title": "Hacked"}).status_code == 401
    assert client.delete("/api/certifications/1").status_code == 401

    assert (
        client.put(
            "/api/profile",
            json={
                "full_name": "Hacker",
                "title": "Hacker",
                "hero_intro": "Unauthorized edit attempt here",
                "about_bio": "Unauthorized edit attempt here",
            },
        ).status_code
        == 401
    )
    assert client.delete("/api/resume").status_code == 401


def test_invalid_login_rejected(client: TestClient):
    res = client.post(
        "/api/auth/login",
        json={"email": "admin@bhuvaneshwar.dev", "password": "WrongPassword!"},
    )
    assert res.status_code == 401


def test_admin_skills_crud_and_public_visibility(client: TestClient):
    _login_admin(client)

    # Create disabled skill
    created = client.post(
        "/api/skills",
        json={
            "name": "PyTorch",
            "category": "Frameworks and Libraries",
            "display_order": 5,
            "is_enabled": False,
        },
    )
    assert created.status_code == 201
    skill_id = created.json()["id"]

    # Unauthenticated request must NOT see disabled skill even with include_disabled=true
    public_client = TestClient(app)
    pub_skills = public_client.get("/api/skills?include_disabled=true").json()
    assert all(s["id"] != skill_id for s in pub_skills)

    # Admin enables skill
    updated = client.put(f"/api/skills/{skill_id}", json={"is_enabled": True})
    assert updated.status_code == 200
    assert updated.json()["is_enabled"] is True

    # Now public sees it
    pub_skills = public_client.get("/api/skills").json()
    assert any(s["id"] == skill_id for s in pub_skills)

    # Delete skill
    deleted = client.delete(f"/api/skills/{skill_id}")
    assert deleted.status_code == 204


def test_admin_projects_crud_and_url_validation(client: TestClient):
    _login_admin(client)

    # Reject javascript: XSS URLs
    bad = client.post(
        "/api/projects",
        json={
            "title": "Bad URL Project",
            "description": "Testing URL scheme validation for security",
            "github_url": "javascript:alert(1)",
        },
    )
    assert bad.status_code == 422

    # Valid project creation + image upload
    created = client.post(
        "/api/projects",
        json={
            "title": "Transformer Text Summarizer",
            "description": "Sequence-to-sequence summarization pipeline using Hugging Face and FastAPI.",
            "technologies": ["Python", "Transformers", "FastAPI"],
            "github_url": "https://github.com/example/summarizer",
            "is_featured": True,
            "display_order": 4,
        },
    )
    assert created.status_code == 201
    project_id = created.json()["id"]

    # Reject bogus image bytes
    bad_img = client.post(
        f"/api/projects/{project_id}/image",
        files={"file": ("evil.png", b"not-a-real-png", "image/png")},
    )
    assert bad_img.status_code == 400

    # Valid minimal PNG header
    png_bytes = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
    good_img = client.post(
        f"/api/projects/{project_id}/image",
        files={"file": ("cover.png", png_bytes, "image/png")},
    )
    assert good_img.status_code == 200
    assert good_img.json()["image_url"].startswith("/uploads/projects/")

    # Cleanup
    assert client.delete(f"/api/projects/{project_id}").status_code == 204


def test_resume_upload_validation_download_and_delete(client: TestClient):
    _login_admin(client)

    # Reject non-PDF
    bad = client.post(
        "/api/resume",
        files={"file": ("resume.txt", b"hello world", "text/plain")},
    )
    assert bad.status_code == 400

    # Reject fake PDF header
    bad_magic = client.post(
        "/api/resume",
        files={"file": ("resume.pdf", b"NOTPDF123", "application/pdf")},
    )
    assert bad_magic.status_code == 400

    # Valid PDF upload
    pdf_bytes = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"
    uploaded = client.post(
        "/api/resume",
        files={"file": ("Bhuvi_Resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert uploaded.status_code == 200
    assert uploaded.json()["has_file"] is True

    # Public download works
    pub = TestClient(app)
    dl = pub.get("/api/resume/download")
    assert dl.status_code == 200
    assert dl.content.startswith(b"%PDF-")

    # Admin delete works
    removed = client.delete("/api/resume")
    assert removed.status_code == 200
    assert removed.json()["has_file"] is False


def test_contact_submission_and_logout(client: TestClient):
    pub = TestClient(app)
    bad = pub.post(
        "/api/contact",
        json={"name": "A", "email": "not-an-email", "subject": "Hi", "message": "short"},
    )
    assert bad.status_code == 422

    ok = pub.post(
        "/api/contact",
        json={
            "name": "Recruiter",
            "email": "recruiter@example.com",
            "subject": "AI/ML Internship Inquiry",
            "message": "Hello Gajula, we would love to connect regarding an ML internship.",
        },
    )
    assert ok.status_code == 201

    _login_admin(client)
    stats = client.get("/api/admin/stats").json()
    assert stats["unread_messages"] >= 1

    messages = client.get("/api/contact").json()
    assert len(messages) >= 1
    msg_id = messages[0]["id"]
    marked = client.patch(f"/api/contact/{msg_id}/read?is_read=true")
    assert marked.status_code == 200
    assert marked.json()["is_read"] is True
    assert client.delete(f"/api/contact/{msg_id}").status_code == 204

    logout_res = client.post("/api/auth/logout")
    assert logout_res.status_code == 200
    assert client.get("/api/auth/me").status_code == 401


def test_certifications_profile_and_resume_replace_reflected_publicly(client: TestClient):
    _login_admin(client)
    pub = TestClient(app)

    # 1. Certifications CRUD + image upload + reflection on /api/portfolio
    cert_res = client.post(
        "/api/certifications",
        json={
            "title": "Deep Learning Specialization",
            "issuer": "DeepLearning.AI",
            "issue_date": "2026",
            "description": "Neural networks, CNNs, and sequence models.",
            "credential_url": "https://example.com/cert/123",
            "display_order": 5,
        },
    )
    assert cert_res.status_code == 201
    cert_id = cert_res.json()["id"]

    png_bytes = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
    cert_img = client.post(
        f"/api/certifications/{cert_id}/image",
        files={"file": ("cert.png", png_bytes, "image/png")},
    )
    assert cert_img.status_code == 200
    assert cert_img.json()["image_url"].startswith("/uploads/certifications/")

    cert_upd = client.put(f"/api/certifications/{cert_id}", json={"issuer": "Coursera"})
    assert cert_upd.status_code == 200

    portfolio_certs = pub.get("/api/portfolio").json()["certifications"]
    assert any(c["id"] == cert_id and c["issuer"] == "Coursera" for c in portfolio_certs)

    assert client.delete(f"/api/certifications/{cert_id}").status_code == 204

    # 2. Resume upload & replace + sanitized Content-Disposition header
    pdf1 = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"
    pdf2 = b"%PDF-1.7\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"
    r1 = client.post(
        "/api/resume",
        files={"file": ('bad"name;resume.pdf', pdf1, "application/pdf")},
    )
    assert r1.status_code == 200
    r2 = client.post(
        "/api/resume",
        files={"file": ("Final_Resume.pdf", pdf2, "application/pdf")},
    )
    assert r2.status_code == 200
    assert r2.json()["original_filename"] == "Final_Resume.pdf"

    view_res = pub.get("/api/resume/view")
    assert view_res.status_code == 200
    assert "Final_Resume.pdf" in view_res.headers.get("content-disposition", "")
    assert "frame-ancestors" in view_res.headers.get("content-security-policy", "")
    assert client.delete("/api/resume").status_code == 200

    # 3. Profile update + avatar upload/delete reflected on /api/portfolio
    prof_res = client.put(
        "/api/profile",
        json={
            "full_name": "Gajula Bhuvaneshwar",
            "title": "Aspiring AI/ML Engineer",
            "hero_intro": "I'm a Computer Science Engineering student passionate about Artificial Intelligence, Machine Learning and Deep Learning. I enjoy building intelligent applications and solving real-world problems using Python and modern technologies.",
            "about_bio": "Computer Science Engineering student focused on AI, ML, Deep Learning, and practical software delivery.",
            "availability": "Open to AI/ML Internships",
            "location": "Hyderabad, India",
            "email": "bhuvi@example.com",
            "github_url": "https://github.com/example-user",
            "linkedin_url": "https://www.linkedin.com/in/example-user",
        },
    )
    assert prof_res.status_code == 200

    av_res = client.post(
        "/api/profile/avatar",
        files={"file": ("avatar.png", png_bytes, "image/png")},
    )
    assert av_res.status_code == 200
    assert av_res.json()["avatar_url"].startswith("/uploads/profile/")

    pub_profile = pub.get("/api/portfolio").json()["profile"]
    assert pub_profile["location"] == "Hyderabad, India"
    assert pub_profile["github_url"] == "https://github.com/example-user"
    assert pub_profile["avatar_url"].startswith("/uploads/profile/")

    assert client.delete("/api/profile/avatar").status_code == 200


def test_security_headers_production_guard_and_rate_limit(client: TestClient):
    from app.config import Settings
    from app.database import SessionLocal
    from app.models import AdminUser
    from app.routers.auth import _FAILED_ATTEMPTS

    # Security headers present on public API
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.headers.get("x-content-type-options") == "nosniff"
    assert health.headers.get("x-frame-options") == "DENY"

    # Password stored as Argon2 hash, never plaintext
    db = SessionLocal()
    try:
        admin = db.query(AdminUser).first()
        assert admin is not None
        assert admin.password_hash.startswith("$argon2")
        assert "StrongTestPass!2026" not in admin.password_hash
    finally:
        db.close()

    # Production config rejects insecure cookies or wildcard CORS
    bad_prod = Settings(
        ENVIRONMENT="production",
        SECRET_KEY="x" * 40,
        COOKIE_SECURE=False,
        CORS_ORIGINS="https://example.vercel.app",
    )
    with pytest.raises(RuntimeError):
        bad_prod.validate_production_settings()

    bad_cors = Settings(
        ENVIRONMENT="production",
        SECRET_KEY="x" * 40,
        COOKIE_SECURE=True,
        CORS_ORIGINS="*",
    )
    with pytest.raises(RuntimeError):
        bad_cors.validate_production_settings()

    # Brute-force protection triggers HTTP 429 after 10 failures
    _FAILED_ATTEMPTS.clear()
    for _ in range(10):
        res = client.post(
            "/api/auth/login",
            json={"email": "admin@bhuvaneshwar.dev", "password": "wrong"},
        )
        assert res.status_code == 401
    blocked = client.post(
        "/api/auth/login",
        json={"email": "admin@bhuvaneshwar.dev", "password": "wrong"},
    )
    assert blocked.status_code == 429
    _FAILED_ATTEMPTS.clear()
