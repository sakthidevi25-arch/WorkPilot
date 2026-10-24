from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
ROOT_DIR = BACKEND_DIR.parent
DEFAULT_DATA_DIR = BACKEND_DIR / "data"


class Settings(BaseSettings):
    """Application configuration sourced from environment variables / .env."""

    app_name: str = "WorkPilot AI"
    app_version: str = "0.1.0"
    app_env: str = "development"
    log_level: str = "INFO"

    gemini_api_key: SecretStr | None = None
    llm_model: str = "gemini-2.5-flash"
    embedding_model: str = "gemini-embedding-001"
    embedding_dimensions: int = 768
    llm_mode: Literal["auto", "live", "mock"] = "auto"
    llm_temperature: float = 0.2
    llm_max_output_tokens: int = 4096
    llm_timeout_seconds: int = 60
    llm_max_retries: int = 2

    database_url: str = f"sqlite:///{(DEFAULT_DATA_DIR / 'workpilot.db').as_posix()}"
    chroma_dir: Path = DEFAULT_DATA_DIR / "chroma"

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    max_upload_mb: int = 20

    model_config = SettingsConfigDict(
        env_file=(ROOT_DIR / ".env", BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    @property
    def has_gemini_key(self) -> bool:
        return bool(self.gemini_api_key and self.gemini_api_key.get_secret_value().strip())

    @property
    def is_mock(self) -> bool:
        """True when the app runs in clearly-labelled demo mode."""
        if self.llm_mode == "mock":
            return True
        if self.llm_mode == "live":
            return False
        return not self.has_gemini_key

    @property
    def effective_llm_mode(self) -> str:
        if self.llm_mode == "mock":
            return "mock"
        if self.llm_mode == "live":
            return "live" if self.has_gemini_key else "missing-key"
        return "live" if self.has_gemini_key else "mock"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024

    @property
    def embedding_backend(self) -> str:
        return "hash" if self.is_mock else "gemini"

    @property
    def collection_name(self) -> str:
        """Chroma collection name is scoped to the embedding backend + dimension."""
        return f"project_docs_{self.embedding_backend}_{self.embedding_dimensions}"

    @property
    def database_is_sqlite(self) -> bool:
        return self.database_url.startswith("sqlite")

    @property
    def resolved_database_url(self) -> str:
        """Resolve relative SQLite paths against the backend directory."""
        if not self.database_is_sqlite:
            return self.database_url
        raw = self.database_url.replace("sqlite:///", "", 1)
        db_path = Path(raw)
        if not db_path.is_absolute():
            db_path = (BACKEND_DIR / raw).resolve()
        return f"sqlite:///{db_path.as_posix()}"

    def ensure_directories(self) -> None:
        DEFAULT_DATA_DIR.mkdir(parents=True, exist_ok=True)
        if self.database_is_sqlite:
            raw = self.resolved_database_url.replace("sqlite:///", "", 1)
            Path(raw).parent.mkdir(parents=True, exist_ok=True)
        Path(self.chroma_dir).mkdir(parents=True, exist_ok=True)


@lru_cache
def get_settings() -> Settings:
    return Settings()
