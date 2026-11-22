"""
Database Connection & Health Diagnostics Tool
StockSense AI - Final Year Engineering Project
"""

import sys
import os
from pathlib import Path

# Add project root to sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.append(str(PROJECT_ROOT))

from sqlalchemy import create_engine, inspect, text
from database.models import Base

# Default to PostgreSQL, with graceful fallback to SQLite for local development
DEFAULT_PG_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/stocksense_db")
SQLITE_FALLBACK_URL = f"sqlite:///{PROJECT_ROOT}/backend/stocksense.db"


def test_database_connection():
    print("=" * 70)
    print("StockSense AI - Database Connectivity & Health Diagnostics")
    print("=" * 70)

    engine = None
    target_url = DEFAULT_PG_URL
    is_sqlite = False

    print(f"\n[1/3] Attempting connection to primary database:\n      {target_url}")
    try:
        engine = create_engine(target_url, connect_args={"connect_timeout": 3} if "postgresql" in target_url else {})
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print("  --> [SUCCESS] Connected successfully to PostgreSQL database!")
    except Exception as pg_err:
        print(f"  --> [NOTICE] Could not connect to PostgreSQL: {pg_err}")
        print(f"\n[2/3] Switching to development fallback database:\n      {SQLITE_FALLBACK_URL}")
        try:
            target_url = SQLITE_FALLBACK_URL
            engine = create_engine(target_url)
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            is_sqlite = True
            print("  --> [SUCCESS] Connected successfully to local development database.")
        except Exception as sq_err:
            print(f"  --> [ERROR] Failed to connect to fallback database: {sq_err}")
            return False

    print("\n[3/3] Inspecting Schema & Verifying Tables...")
    try:
        # Create tables if they do not exist
        Base.metadata.create_all(bind=engine)
        inspector = inspect(engine)
        existing_tables = inspector.get_table_names()

        expected_tables = [
            "users", "stocks", "historical_prices", "predictions", "model_metrics",
            "portfolios", "portfolio_holdings", "watchlists", "news_articles",
            "sentiment_results", "model_training_runs"
        ]

        print(f"  --> Found {len(existing_tables)} tables in database.")
        all_present = True
        with engine.connect() as conn:
            for tbl in expected_tables:
                if tbl in existing_tables:
                    count = conn.execute(text(f"SELECT COUNT(*) FROM {tbl}")).scalar()
                    print(f"      [OK] Table '{tbl:<22}': {count:>5} records")
                else:
                    print(f"      [MISSING] Table '{tbl}' not found!")
                    all_present = False

        print("-" * 70)
        if all_present:
            print("[STATUS] ALL 11 TABLES ARE HEALTHY AND ACCESSIBLE.")
        else:
            print("[STATUS] WARNING: Some tables are missing.")
        print(f"[ACTIVE DIALECT]: {'SQLite (Development Fallback)' if is_sqlite else 'PostgreSQL (Production)'}")
        print("=" * 70)
        return True

    except Exception as e:
        print(f"  --> [ERROR] Error during schema inspection: {e}")
        return False


if __name__ == "__main__":
    success = test_database_connection()
    sys.exit(0 if success else 1)
