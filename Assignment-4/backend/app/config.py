import os
from sqlalchemy.engine import URL

def _required(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Environment variable {name} is required")
    return value

class Settings:
    def __init__(self) -> None:
        self.app_name = os.getenv("APP_NAME", "Football App")

        self.database_url = URL.create(
            drivername="postgresql+psycopg2",
            username=_required("POSTGRES_USER"),
            password=_required("POSTGRES_PASSWORD"),
            host=os.getenv("POSTGRES_HOST", "db"),
            port=int(os.getenv("POSTGRES_PORT", "5432")),
            database=_required("POSTGRES_DB"),
        )

        self.jwt_secret = _required("JWT_SECRET")
        self.jwt_algorithm = "HS256"
        self.jwt_expire_minutes = int(os.getenv("JWT_EXPIRE_MINUTES", "60"))

        self.admin_email = _required("ADMIN_EMAIL").strip().lower()
        self.admin_password = _required("ADMIN_PASSWORD")

settings = Settings()
