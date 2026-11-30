from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite+aiosqlite:///./aashiana.db"
    jwt_secret: str = "dev-only-secret-change-me"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 15          # short-lived access token
    refresh_days: int = 7                  # refresh token lifetime for normal users
    admin_refresh_hours: int = 8           # admins get a much shorter session
    cors_origins: str = "http://localhost:3000"
    seed_demo_data: bool = True
    admin_email: str = "admin@aashiana.demo"
    admin_password: str = "Admin@123"
    seller_email: str = "seller@aashiana.demo"
    seller_password: str = "Seller@123"
    environment: str = "development"
    trust_proxy: bool = False  # true behind Render/Railway so the client IP comes from X-Forwarded-For
    login_max_failures: int = 5      # per IP + email
    login_window_s: int = 900
    ip_max_failures: int = 30        # per IP across all emails (credential stuffing)
    register_max: int = 10           # sign-ups per IP per window
    register_window_s: int = 3600
    upload_dir: str = "./uploads"  # local disk; mount a persistent volume (or swap storage.py for S3) in production
    db_null_pool: bool = False  # tests / serverless: no pooled connections
    overpass_url: str = "https://overpass-api.de/api/interpreter"

    @property
    def async_database_url(self) -> str:
        """Hosts such as Render/Railway hand out postgres:// or postgresql:// URLs; SQLAlchemy async needs the asyncpg driver."""
        url = self.database_url
        if url.startswith("postgres://"):
            url = "postgresql://" + url[len("postgres://"):]
        if url.startswith("postgresql://"):
            url = "postgresql+asyncpg://" + url[len("postgresql://"):]
        return url

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
