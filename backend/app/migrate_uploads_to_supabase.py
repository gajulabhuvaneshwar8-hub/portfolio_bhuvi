r"""Upload existing local files in backend/uploads/ to Supabase Storage and update DB URLs.

Reads DATABASE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and
SUPABASE_STORAGE_BUCKET from the environment (never hardcoded or printed).

Usage (PowerShell):
    .\.venv\Scripts\python.exe -m app.migrate_uploads_to_supabase --dry-run
    .\.venv\Scripts\python.exe -m app.migrate_uploads_to_supabase
"""

import argparse
import os
import sys
from pathlib import Path
from typing import List, Tuple

from sqlalchemy.orm import Session

from app.config import Settings
from app.database import create_configured_engine, normalize_database_url
from app.models import Certification, Profile, Project, ResumeInfo
from app.storage import (
    EXT_TO_MIME,
    is_remote_url,
    supabase_public_url,
    upload_bytes_to_supabase_sync,
)


def _mime_for_path(path: Path) -> str:
    ext = path.suffix.lower()
    if ext == ".pdf":
        return "application/pdf"
    return EXT_TO_MIME.get(ext, "application/octet-stream")


def _migrate_single_file(
    rel_path: str,
    settings: Settings,
    *,
    dry_run: bool,
) -> str:
    local_file = (settings.upload_path / rel_path).resolve()
    upload_root = settings.upload_path.resolve()
    if upload_root not in local_file.parents or not local_file.is_file():
        raise FileNotFoundError(f"Missing local upload file: {rel_path}")

    public_url = supabase_public_url(rel_path, settings)
    if not dry_run:
        upload_bytes_to_supabase_sync(
            rel_path,
            local_file.read_bytes(),
            _mime_for_path(local_file),
            settings,
        )
    return public_url


def migrate_uploads_to_supabase(
    settings: Settings,
    target_database_url: str,
    *,
    dry_run: bool = False,
) -> List[Tuple[str, str]]:
    """Upload local /uploads/* images and resume PDFs to Supabase Storage and update DB rows."""
    if not settings.use_supabase_storage:
        raise RuntimeError(
            "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables must be set."
        )
    if not target_database_url or not target_database_url.strip():
        raise RuntimeError("DATABASE_URL environment variable must be set.")
    if not normalize_database_url(target_database_url).startswith("postgresql"):
        raise RuntimeError("DATABASE_URL must point to PostgreSQL.")

    pg_engine = create_configured_engine(target_database_url)
    migrated: List[Tuple[str, str]] = []

    try:
        with Session(pg_engine) as db:
            profile = db.query(Profile).first()
            if profile and profile.avatar_url and profile.avatar_url.startswith("/uploads/"):
                rel = profile.avatar_url.removeprefix("/uploads/")
                new_url = _migrate_single_file(rel, settings, dry_run=dry_run)
                if not dry_run:
                    profile.avatar_url = new_url
                migrated.append(("profiles.avatar_url", rel))

            for proj in db.query(Project).order_by(Project.id.asc()).all():
                if proj.image_url and proj.image_url.startswith("/uploads/"):
                    rel = proj.image_url.removeprefix("/uploads/")
                    new_url = _migrate_single_file(rel, settings, dry_run=dry_run)
                    if not dry_run:
                        proj.image_url = new_url
                    migrated.append((f"projects[{proj.id}].image_url", rel))

            for cert in db.query(Certification).order_by(Certification.id.asc()).all():
                if cert.image_url and cert.image_url.startswith("/uploads/"):
                    rel = cert.image_url.removeprefix("/uploads/")
                    new_url = _migrate_single_file(rel, settings, dry_run=dry_run)
                    if not dry_run:
                        cert.image_url = new_url
                    migrated.append((f"certifications[{cert.id}].image_url", rel))

            resume = db.query(ResumeInfo).first()
            if resume and resume.stored_filename and not is_remote_url(resume.stored_filename):
                rel = f"resume/{resume.stored_filename}"
                new_url = _migrate_single_file(rel, settings, dry_run=dry_run)
                if not dry_run:
                    resume.stored_filename = new_url
                migrated.append(("resume_info.stored_filename", rel))

            if not dry_run:
                db.commit()
    finally:
        pg_engine.dispose()

    return migrated


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Upload existing local portfolio media files to Supabase Storage."
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="List local files that would be uploaded without modifying Supabase Storage or DB.",
    )
    args = parser.parse_args()

    settings = Settings()
    target_url = os.environ.get("DATABASE_URL", "")
    try:
        items = migrate_uploads_to_supabase(settings, target_url, dry_run=args.dry_run)
    except Exception as exc:
        print(f"Upload migration failed: {exc}", file=sys.stderr)
        return 1

    label = "DRY RUN" if args.dry_run else "UPLOAD MIGRATION COMPLETE"
    print(f"{label}: {len(items)} file(s) processed")
    for field_ref, rel in items:
        print(f"  - {field_ref}: {rel}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
