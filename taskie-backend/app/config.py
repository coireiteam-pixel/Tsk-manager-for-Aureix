from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Taskie Backend"
    environment: Literal["development", "test", "production"] = "development"
    api_prefix: str = "/api"

    database_url: str = Field(default="postgresql+psycopg://taskie:taskie123@localhost:5432/taskie")
    create_tables_on_startup: bool = True

    jwt_secret: str = Field(default="change-this-secret-before-production")
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 60

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    huggingface_token: str | None = None
    huggingface_dataset_id: str | None = None
    huggingface_dataset_split: str = "train"
    huggingface_title_field: str = "title"
    huggingface_description_field: str = "description"
    huggingface_external_id_field: str | None = None
    huggingface_sync_limit: int = 50

    scheduler_enabled: bool = False
    scheduler_interval_seconds: int = 300

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def parsed_cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
