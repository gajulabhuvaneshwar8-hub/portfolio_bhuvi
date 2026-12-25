from pathlib import Path

from sqlalchemy import create_engine, event
from sqlalchemy.engine import make_url
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from sqlalchemy.pool import NullPool

from app.config import get_settings

settings = get_settings()


def normalize_database_url(database_url: str) -> str:
    """Normalize PostgreSQL URLs for SQLAlchemy 2.0 and psycopg2."""
    url = database_url.strip()
    if url.startswith("postgres://"):
        return "postgresql+psycopg2://" + url[len("postgres://") :]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg2://" + url[len("postgresql://") :]
    return url


def create_configured_engine(database_url: str):
    """Create a SQLAlchemy engine configured for local SQLite or Supabase PostgreSQL."""
    normalized_url = normalize_database_url(database_url)
    parsed_url = make_url(normalized_url)
    backend_name = parsed_url.get_backend_name()

    connect_args = {}
    engine_kwargs = {"future": True}

    if backend_name == "sqlite":
        connect_args["check_same_thread"] = False
        if parsed_url.database and parsed_url.database != ":memory:":
            Path(parsed_url.database).expanduser().resolve().parent.mkdir(
                parents=True, exist_ok=True
            )
    elif backend_name == "postgresql":
        # Supabase Transaction Pooler handles connection pooling externally;
        # NullPool prevents serverless instances from holding idle DB connections.
        engine_kwargs["poolclass"] = NullPool
        host = (parsed_url.host or "").lower()
        if host not in {"localhost", "127.0.0.1", "::1"} and "sslmode" not in parsed_url.query:
            connect_args["sslmode"] = "require"

    created_engine = create_engine(
        normalized_url,
        connect_args=connect_args,
        **engine_kwargs,
    )

    if backend_name == "sqlite":
        @event.listens_for(created_engine, "connect")
        def _configure_sqlite_pragmas(dbapi_connection, _connection_record):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.execute("PRAGMA journal_mode=WAL")
            cursor.execute("PRAGMA busy_timeout=5000")
            cursor.close()

    return created_engine


engine = create_configured_engine(settings.DATABASE_URL)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
