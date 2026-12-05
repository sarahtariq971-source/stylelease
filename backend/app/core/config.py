"""Settings read from backend/.env. Secrets live only there (CLAUDE.md section 5)."""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    jwt_secret: str
    frontend_origin: str = "http://localhost:3000"
    cookie_secure: bool = False

    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from_name: str = "StyleLease"
    # Gmail needs STARTTLS on port 587; only a local stand-in mail server would turn it off.
    smtp_starttls: bool = True

    admin_name: str = ""
    admin_email: str = ""
    admin_phone: str = ""
    admin_password: str = ""

    upload_dir: str = "uploads"

    # Session rules (designs #7, #384, #432; D4 "Keep me logged in")
    access_token_minutes: int = 15
    session_idle_minutes: int = 30
    remember_me_days: int = 30

    @property
    def email_configured(self) -> bool:
        values = (self.smtp_host, self.smtp_user, self.smtp_password)
        return all(values) and not any("CHANGE_ME" in v for v in values)


@lru_cache
def get_settings() -> Settings:
    return Settings()
