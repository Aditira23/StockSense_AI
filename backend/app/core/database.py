"""
Database Engine & Session Management with Resilient PostgreSQL & SQLite Fallback
"""

import logging
from pathlib import Path
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from backend.app.core.config import settings
from database.models import Base

logger = logging.getLogger("stocksense.database")

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent.parent
SQLITE_FALLBACK_URL = f"sqlite:///{PROJECT_ROOT}/backend/stocksense.db"


def init_engine():
    """Tries PostgreSQL first; falls back seamlessly to SQLite if PostgreSQL is unavailable."""
    url = settings.DATABASE_URL
    try:
        if "postgresql" in url:
            engine = create_engine(url, connect_args={"connect_timeout": 2}, pool_pre_ping=True)
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            logger.info("Connected successfully to PostgreSQL database.")
            return engine
    except Exception as e:
        logger.warning(f"PostgreSQL connection failed ({e}). Falling back to local SQLite: {SQLITE_FALLBACK_URL}")

    engine = create_engine(SQLITE_FALLBACK_URL, connect_args={"check_same_thread": False})
    return engine


engine = init_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """FastAPI database session dependency."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_all_tables():
    """Ensures all 11 tables are created in the active database engine."""
    Base.metadata.create_all(bind=engine)
