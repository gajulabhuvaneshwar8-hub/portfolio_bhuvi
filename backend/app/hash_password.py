"""Generate an Argon2 password hash for ADMIN_PASSWORD_HASH without echoing input."""

import getpass
import sys

from app.security import hash_password


def main() -> int:
    password = getpass.getpass("Enter production admin password (min 12 chars): ")
    if len(password) < 12:
        print("Error: Password must be at least 12 characters.", file=sys.stderr)
        return 1

    confirm = getpass.getpass("Confirm admin password: ")
    if password != confirm:
        print("Error: Passwords do not match.", file=sys.stderr)
        return 1

    print("\nCopy this Argon2 hash into Render -> ADMIN_PASSWORD_HASH:\n")
    print(hash_password(password))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
