"""Password hashing with bcrypt (FR-010) and the shared password rule (#18, #22)."""
import re

import bcrypt

PASSWORD_RULE = "Use 8+ characters with a number"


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
    if len(password) < 8 or not re.search(r"\d", password):
        return PASSWORD_RULE
    if len(password.encode()) > 72:
        return "Use at most 72 characters"
    return None
