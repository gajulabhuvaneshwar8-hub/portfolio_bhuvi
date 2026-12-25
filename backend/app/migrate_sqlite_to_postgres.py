r"""Safely migrate portfolio data from local SQLite to Supabase PostgreSQL.

This script reads the source SQLite database in strict read-only mode, creates
schema tables on the target PostgreSQL database if needed, preserves all IDs,
relationships, timestamps, admin credentials, and data, resets PostgreSQL ID
sequences, and verifies row counts before committing.

Usage (PowerShell):
    $env:DATABASE_URL = "postgresql://..."
    .\.venv\Scripts\python.exe -m app.migrate_sqlite_to_postgres --dry-run
    .\.venv\Scripts\python.exe -m app.migrate_sqlite_to_postgres
"""

import argparse
import os
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Iterable, List, Tuple

from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

from app.config import BASE_DIR
from app.database import Base, create_configured_engine, normalize_database_url
from app.models import (
    AdminUser,
    Certification,
    ContactMessage,
    Profile,
    Project,
    ResumeInfo,
    Skill,
)

# Ordered by foreign-key dependencies (parents before children)
MIGRATION_MODELS = (
    AdminUser,
    Profile,
    Skill,
    Project,
    Certification,
    ResumeInfo,
    ContactMessage,
)


def _create_readonly_sqlite_engine(sqlite_path: Path):
    if not sqlite_path.is_file():
        raise FileNotFoundError(f"Source SQLite database not found: {sqlite_path}")

    resolved = sqlite_path.resolve()

    def _connect_ro():
        return sqlite3.connect(f"file:{resolved.as_posix()}?mode=ro", uri=True)

    return create_engine("sqlite://", creator=_connect_ro, future=True)


def _normalize_row_values(model, row_obj) -> dict:
    values = {}
    for col in model.__table__.columns:
        val = getattr(row_obj, col.name)
        if isinstance(val, datetime) and val.tzinfo is None:
            val = val.replace(tzinfo=timezone.utc)
        values[col.name] = val
    return values


def _read_source_snapshot(sqlite_path: Path) -> List[Tuple[type, List[dict]]]:
    src_engine = _create_readonly_sqlite_engine(sqlite_path)
    snapshot: List[Tuple[type, List[dict]]] = []
    try:
        with Session(src_engine) as src_db:
            for model in MIGRATION_MODELS:
                rows = src_db.query(model).order_by(model.id.asc()).all()
                snapshot.append((model, [_normalize_row_values(model, r) for r in rows]))
    finally:
        src_engine.dispose()
    return snapshot


def _validate_postgres_url(target_url: str) -> None:
    if not target_url or not target_url.strip():
        raise RuntimeError(
            "DATABASE_URL environment variable is not set. "
            "Set it in your terminal session before running this script."
        )
    try:
        parsed = make_url(normalize_database_url(target_url))
    except Exception:
        raise RuntimeError("Target DATABASE_URL is not a valid PostgreSQL connection URI.")
    if parsed.get_backend_name() != "postgresql":
        raise RuntimeError(
            "Target DATABASE_URL must point to PostgreSQL (postgresql://...), not SQLite."
        )


def _reset_postgres_sequences(pg_db: Session, models: Iterable[type]) -> None:
    for model in models:
        table_name = model.__tablename__
        seq_name = pg_db.execute(
            text("SELECT pg_get_serial_sequence(:tbl, 'id')"),
            {"tbl": table_name},
        ).scalar()
        if not seq_name:
            continue
        max_id = pg_db.execute(text(f'SELECT MAX(id) FROM "{table_name}"')).scalar()
        if max_id is None:
            pg_db.execute(
                text("SELECT setval(:seq, 1, false)"),
                {"seq": seq_name},
            )
        else:
            pg_db.execute(
                text("SELECT setval(:seq, :val, true)"),
                {"seq": seq_name, "val": int(max_id)},
            )


def migrate_sqlite_to_postgres(
    source_sqlite_path: Path,
    target_database_url: str,
    *,
    dry_run: bool = False,
    replace_target: bool = False,
) -> Dict[str, int]:
    """Copy all 7 portfolio tables from read-only SQLite into PostgreSQL."""
    _validate_postgres_url(target_database_url)
    snapshot = _read_source_snapshot(source_sqlite_path)
    source_counts = {model.__tablename__: len(rows) for model, rows in snapshot}

    if dry_run:
        return source_counts

    pg_engine = create_configured_engine(target_database_url)
    try:
        Base.metadata.create_all(bind=pg_engine)

        with Session(pg_engine) as pg_db:
            non_empty = [
                model.__tablename__
                for model in MIGRATION_MODELS
                if pg_db.query(model).count() > 0
            ]
            if non_empty and not replace_target:
                raise RuntimeError(
                    "Target PostgreSQL tables already contain data: "
                    f"{', '.join(non_empty)}. "
                    "Aborting to avoid overwriting existing records. "
                    "Re-run with --replace-target only if you want to replace target data."
                )

            if non_empty and replace_target:
                for model in reversed(MIGRATION_MODELS):
                    pg_db.query(model).delete(synchronize_session=False)
                pg_db.flush()

            for model, rows in snapshot:
                if rows:
                    pg_db.bulk_insert_mappings(model, rows)

            pg_db.flush()
            _reset_postgres_sequences(pg_db, MIGRATION_MODELS)

            # Verify migrated counts before commit
            for model, rows in snapshot:
                target_count = pg_db.query(model).count()
                if target_count != len(rows):
                    raise RuntimeError(
                        f"Row count mismatch on {model.__tablename__}: "
                        f"source={len(rows)}, target={target_count}."
                    )

            pg_db.commit()
    finally:
        pg_engine.dispose()

    return source_counts


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Safely migrate local SQLite portfolio data to Supabase PostgreSQL."
    )
    parser.add_argument(
        "--source",
        type=Path,
        default=BASE_DIR / "portfolio.db",
        help="Path to source SQLite database (opened read-only). Defaults to backend/portfolio.db.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Inspect source SQLite counts and validate DATABASE_URL without writing to PostgreSQL.",
    )
    parser.add_argument(
        "--replace-target",
        action="store_true",
        help="Clear existing rows in target PostgreSQL tables before inserting SQLite records.",
    )
    args = parser.parse_args()

    target_url = os.environ.get("DATABASE_URL", "")
    try:
        counts = migrate_sqlite_to_postgres(
            args.source,
            target_url,
            dry_run=args.dry_run,
            replace_target=args.replace_target,
        )
    except Exception as exc:
        print(f"Migration failed: {exc}", file=sys.stderr)
        return 1

    mode_label = "DRY RUN (no changes written)" if args.dry_run else "MIGRATION COMPLETE"
    print(f"{mode_label} — Source: {args.source.name} -> Target: PostgreSQL (from DATABASE_URL)")
    for table_name, count in counts.items():
        print(f"  - {table_name}: {count} row(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
