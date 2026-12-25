import os
import secrets
from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    ENVIRONMENT: str = "development"
    DATABASE_URL: str = f"sqlite:///{(BASE_DIR / 'portfolio.db').as_posix()}"
    UPLOAD_DIR: str = str(BASE_DIR / "uploads")
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    SECRET_KEY: str = ""
    ADMIN_EMAIL: str = "admin@bhuvaneshwar.dev"
    ADMIN_FULL_NAME: str = "Gajula Bhuvaneshwar"
    ADMIN_PASSWORD: str = ""
    ADMIN_PASSWORD_HASH: str = ""

    COOKIE_NAME: str = "portfolio_admin_session"
    COOKIE_SECURE: bool = False
    COOKIE_SAMESITE: str = "lax"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 720

    MAX_IMAGE_BYTES: int = 4 * 1024 * 1024
    MAX_RESUME_BYTES: int = 4 * 1024 * 1024

    # Optional Supabase Storage configuration (server-side only, required for persistent uploads on Vercel)
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    SUPABASE_STORAGE_BUCKET: str = "portfolio-media"

    @field_validator("COOKIE_SAMESITE")
    @classmethod
    def validate_samesite(cls, v: str) -> str:
        normalized = v.strip().lower()
        if normalized not in {"lax", "strict", "none"}:
            raise ValueError("COOKIE_SAMESITE must be one of: lax, strict, none")
        return normalized

    @property
    def is_vercel(self) -> bool:
        return bool(os.environ.get("VERCEL"))

    @property
    def use_supabase_storage(self) -> bool:
        return bool(self.SUPABASE_URL.strip() and self.SUPABASE_SERVICE_ROLE_KEY.strip())

    @property
    def supabase_base_url(self) -> str:
        return self.SUPABASE_URL.strip().rstrip("/")

    @property
    def cors_origins_list(self) -> List[str]:
        origins = [o.strip().rstrip("/") for o in self.CORS_ORIGINS.split(",") if o.strip()]
        if self.is_vercel:
            for env_key in ("VERCEL_PROJECT_PRODUCTION_URL", "VERCEL_URL"):
                host = os.environ.get(env_key, "").strip().rstrip("/")
                if host and not host.startswith(("http://", "https://")):
                    candidate = f"https://{host}"
                    if candidate not in origins:
                        origins.append(candidate)
            # Strip local dev defaults on Vercel when Vercel hostnames are available
            if any(o.startswith("https://") for o in origins):
                origins = [
                    o
                    for o in origins
                    if not o.startswith(("http://localhost", "http://127.0.0.1"))
                ]
        return origins

    @property
    def upload_path(self) -> Path:
        p = Path(self.UPLOAD_DIR)
        if not p.is_absolute():
            p = (BASE_DIR / p).resolve()
        if self.is_vercel and (
            p == (BASE_DIR / "uploads").resolve() or BASE_DIR.resolve() in p.parents
        ):
            return Path("/tmp/uploads")
        return p

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.strip().lower() == "production"

    def resolve_secret_key(self) -> str:
        if self.SECRET_KEY and len(self.SECRET_KEY) >= 32:
            return self.SECRET_KEY
        if self.is_production:
            raise RuntimeError("SECRET_KEY (min 32 chars) must be set in production.")
        # Ephemeral dev key when SECRET_KEY is omitted in local dev/testing
        if not self._ephemeral_secret:
            object.__setattr__(self, "_ephemeral_secret", secrets.token_urlsafe(48))
        return self._ephemeral_secret

    def validate_production_settings(self) -> None:
        if not self.is_production:
            return
        self.resolve_secret_key()
        if not self.COOKIE_SECURE:
            raise RuntimeError("COOKIE_SECURE must be true in production (HTTPS required).")
        if not self.cors_origins_list or "*" in self.cors_origins_list:
            raise RuntimeError("CORS_ORIGINS must explicitly list allowed HTTPS origins in production.")
        for origin in self.cors_origins_list:
            if not origin.startswith("https://"):
                raise RuntimeError(f"Production CORS origin must use https://: {origin}")

    _ephemeral_secret: str = ""


@lru_cache
def get_settings() -> Settings:
    return Settings()
