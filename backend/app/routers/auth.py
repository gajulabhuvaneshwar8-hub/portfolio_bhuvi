import time
from collections import defaultdict, deque
from datetime import datetime, timezone
from threading import Lock

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.models import AdminUser
from app.schemas import AdminUserOut, LoginRequest
from app.security import (
    clear_auth_cookie,
    create_access_token,
    get_current_admin,
    set_auth_cookie,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

# Sliding-window failed-login throttle per client IP (10 failed attempts / 15 minutes)
_FAILED_ATTEMPTS: dict[str, deque[float]] = defaultdict(deque)
_ATTEMPTS_LOCK = Lock()
MAX_FAILED_ATTEMPTS = 10
WINDOW_SECONDS = 900


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _prune_old_attempts(ip: str, now: float) -> deque[float]:
    q = _FAILED_ATTEMPTS[ip]
    cutoff = now - WINDOW_SECONDS
    while q and q[0] < cutoff:
        q.popleft()
    return q


@router.post("/login", response_model=AdminUserOut)
def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
):
    ip = _client_ip(request)
    now = time.monotonic()

    with _ATTEMPTS_LOCK:
        attempts = _prune_old_attempts(ip, now)
        if len(attempts) >= MAX_FAILED_ATTEMPTS:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many failed login attempts. Please try again later.",
            )

    email = payload.email.strip().lower()
    admin = db.query(AdminUser).filter(AdminUser.email == email).first()

    if not admin or not admin.is_active or not verify_password(payload.password, admin.password_hash):
        with _ATTEMPTS_LOCK:
            _prune_old_attempts(ip, now).append(now)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    with _ATTEMPTS_LOCK:
        _FAILED_ATTEMPTS.pop(ip, None)

    admin.last_login_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(admin)

    token = create_access_token(admin.id, admin.email, settings)
    set_auth_cookie(response, token, settings)
    return admin


@router.post("/logout", status_code=status.HTTP_200_OK)
def logout(
    response: Response,
    settings: Settings = Depends(get_settings),
):
    clear_auth_cookie(response, settings)
    return {"message": "Signed out successfully."}


@router.get("/me", response_model=AdminUserOut)
def me(admin: AdminUser = Depends(get_current_admin)):
    return admin
