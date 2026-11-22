"""
Application Configuration Settings for StockSense AI
"""

import os
from typing import List
from pydantic_settings import BaseSettings
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    APP_NAME: str = "StockSense AI"
    APP_ENV: str = "development"
    DEBUG: bool = True
    PORT: int = 8000
    HOST: str = "127.0.0.1"

    # Database: Default PostgreSQL, fallback to local SQLite
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "postgresql://postgres:postgres@localhost:5432/stocksense_db"
    )

    # JWT Authentication
    SECRET_KEY: str = "stocksense_ai_super_secret_jwt_key_final_year_major_project"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # Indian Market Settings
    MARKET_TIMEZONE: str = "Asia/Kolkata"
    DEFAULT_BENCHMARK: str = "^NSEI"
    CACHE_EXPIRY_SECONDS: int = 300

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ]

    class Config:
        env_file = str(BASE_DIR / ".env")
        extra = "ignore"


settings = Settings()
