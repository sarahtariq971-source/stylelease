"""Creates the first administrator from backend/.env. Administrators never sign up (FR-002).

Run from backend/: python -m app.scripts.seed_admin   (safe to run more than once)
"""
from sqlalchemy import or_, select

from app.core.config import get_settings
from app.core.passwords import hash_password, password_problem
from app.core.security import utcnow
from app.db.session import SessionLocal
from app.models import User
from app.models.enums import AccountStatus, Role


def main() -> None:
    s = get_settings()
    email = s.admin_email.strip().lower()
    if not (s.admin_name and email and s.admin_phone and s.admin_password):
        raise SystemExit("Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE and ADMIN_PASSWORD in backend/.env")
    problem = password_problem(s.admin_password)
    if problem:
        raise SystemExit(f"ADMIN_PASSWORD: {problem}")

    with SessionLocal() as db:
        existing = db.scalar(select(User).where(or_(User.email == email, User.phone == s.admin_phone)))
        if existing:
            print("An account with this email or phone already exists; nothing changed.")
            return
        db.add(User(
            name=s.admin_name.strip(),
            email=email,
            phone=s.admin_phone,
            password_hash=hash_password(s.admin_password),
            role=Role.ADMINISTRATOR,
            account_status=AccountStatus.ACTIVE,
            registered_date=utcnow(),
        ))
        db.commit()
        print("Administrator created.")


if __name__ == "__main__":
    main()
