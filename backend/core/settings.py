from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """
    Application configuration loaded from environment variables.
    """

    app_name: str = "EVision Telangana API"
    app_version: str = "1.0.0"
    app_env: str = "development"
    debug: bool = True

    host: str = "127.0.0.1"
    port: int = 8000

    database_url: str = "sqlite:///database/evision.db"

    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"

    gemini_model: str = "gemini-2.5-flash"

    gemini_temperature: float = 0.2

    gemini_max_output_tokens: int = 2048

    request_timeout: int = 60

    model_directory: Path = ROOT_DIR / "models" / "trained"

    model_config = SettingsConfigDict(
        env_file=ROOT_DIR / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    """
    Return a cached application settings instance.
    """

    return Settings()


settings = get_settings()
