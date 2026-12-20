"""CLI utility to configure or rotate the single authorized admin account password."""

import getpass
import sys

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.models import AdminUser
from app.security import hash_password


def main() -> int:
    settings = get_settings()
    Base.metadata.create_all(bind=engine)

    email = input(f"Admin email [{settings.ADMIN_EMAIL}]: ").strip().lower() or settings.ADMIN_EMAIL.strip().lower()
    full_name = input(f"Admin full name [{settings.ADMIN_FULL_NAME}]: ").strip() or settings.ADMIN_FULL_NAME.strip()
    password = getpass.getpass("New admin password (min 12 chars): ")
    if len(password) < 12:
        print("Error: Password must be at least 12 characters.", file=sys.stderr)
        return 1

    confirm = getpass.getpass("Confirm admin password: ")
    if password != confirm:
        print("Error: Passwords do not match.", file=sys.stderr)
        return 1

    db = SessionLocal()
    try:
        admin = db.query(AdminUser).first()
        hashed = hash_password(password)
        if admin:
            admin.email = email
            admin.full_name = full_name
            admin.password_hash = hashed
            admin.is_active = True
            print(f"Updated authorized admin account: {email}")
        else:
            admin = AdminUser(
                email=email,
                full_name=full_name,
                password_hash=hashed,
                is_active=True,
            )
            db.add(admin)
            print(f"Created authorized admin account: {email}")
        db.commit()
    finally:
        db.close()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
