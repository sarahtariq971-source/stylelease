"""Password hashing with bcrypt (FR-010) and the shared password rule (#18, #22)."""
import re

import bcrypt

# Stronger rule asked for by Khadija on 5 Dec 2026 (DECISIONS): 8+ characters with all four kinds
# of character below. The frontend shows the same checks (frontend/src/lib/validation.ts).
_PARTS = (
    (r"[A-Z]", "capital letter"),
    (r"[a-z]", "small letter"),
    (r"\d", "number"),
    (r"[^A-Za-z0-9]", "symbol"),
)


def hash_password(password: str) -> str:
    # bcrypt reads at most 72 bytes; longer inputs are refused by validation, not cut silently.
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12)).decode()


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), password_hash.encode())
    except ValueError:
        return False


def password_problem(password: str) -> str | None:
    """Returns the message to show, or None when the password is acceptable."""
    missing = [name for pattern, name in _PARTS if not re.search(pattern, password)]
    if len(password) < 8:
        missing.insert(0, "8+ characters")
    if missing:
        return "Needs: " + ", ".join(missing)
    if len(password.encode()) > 72:
        return "Use at most 72 characters"
    return None
