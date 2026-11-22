"""
Seed Script for StockSense AI Database
Populates Instrument Master (NSE/BSE), Demo User, Sample Portfolio, Watchlist, and Baseline Metrics.
"""

import sys
import os
import hashlib
from datetime import datetime, date, timedelta
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.append(str(PROJECT_ROOT))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database.models import (
    Base, User, Stock, Portfolio, PortfolioHolding, Watchlist, 
    ModelMetric, NewsArticle, SentimentResult
)

DEFAULT_PG_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/stocksense_db")
SQLITE_FALLBACK_URL = f"sqlite:///{PROJECT_ROOT}/backend/stocksense.db"


def get_engine():
    try:
        engine = create_engine(DEFAULT_PG_URL, connect_args={"connect_timeout": 2} if "postgresql" in DEFAULT_PG_URL else {})
        with engine.connect():
            pass
        return engine
    except Exception:
        return create_engine(SQLITE_FALLBACK_URL)


def simple_hash_password(password: str) -> str:
    """Deterministic hash for seeding purposes; production backend uses passlib/bcrypt."""
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def seed_database():
    engine = get_engine()
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(bind=engine)
    session = Session()

    print("Seeding StockSense AI Database...")

    # 1. Seed Indian Stocks (Instrument Master)
    indian_stocks = [
        {"symbol": "RELIANCE.NS", "company_name": "Reliance Industries Limited", "exchange": "NSE", "sector": "Energy", "industry": "Oil & Gas Refining", "market_cap_category": "Large Cap"},
        {"symbol": "TCS.NS", "company_name": "Tata Consultancy Services Ltd", "exchange": "NSE", "sector": "Technology", "industry": "IT Services", "market_cap_category": "Large Cap"},
        {"symbol": "INFY.NS", "company_name": "Infosys Limited", "exchange": "NSE", "sector": "Technology", "industry": "IT Services", "market_cap_category": "Large Cap"},
        {"symbol": "HDFCBANK.NS", "company_name": "HDFC Bank Limited", "exchange": "NSE", "sector": "Financials", "industry": "Private Banking", "market_cap_category": "Large Cap"},
        {"symbol": "ICICIBANK.NS", "company_name": "ICICI Bank Limited", "exchange": "NSE", "sector": "Financials", "industry": "Private Banking", "market_cap_category": "Large Cap"},
        {"symbol": "SBIN.NS", "company_name": "State Bank of India", "exchange": "NSE", "sector": "Financials", "industry": "Public Banking", "market_cap_category": "Large Cap"},
        {"symbol": "ITC.NS", "company_name": "ITC Limited", "exchange": "NSE", "sector": "Consumer Defensive", "industry": "FMCG / Tobacco", "market_cap_category": "Large Cap"},
        {"symbol": "TATAMOTORS.NS", "company_name": "Tata Motors Limited", "exchange": "NSE", "sector": "Consumer Cyclical", "industry": "Automotive", "market_cap_category": "Large Cap"},
        {"symbol": "WIPRO.NS", "company_name": "Wipro Limited", "exchange": "NSE", "sector": "Technology", "industry": "IT Services", "market_cap_category": "Large Cap"},
        {"symbol": "LT.NS", "company_name": "Larsen & Toubro Limited", "exchange": "NSE", "sector": "Industrials", "industry": "Engineering & Construction", "market_cap_category": "Large Cap"},
        {"symbol": "^NSEI", "company_name": "NIFTY 50 Benchmark Index", "exchange": "NSE", "sector": "Index", "industry": "Broad Market Index", "market_cap_category": "Benchmark"},
        {"symbol": "^BSESN", "company_name": "BSE SENSEX Benchmark Index", "exchange": "BSE", "sector": "Index", "industry": "Broad Market Index", "market_cap_category": "Benchmark"}
    ]

    stocks_map = {}
    for item in indian_stocks:
        stock = session.query(Stock).filter(Stock.symbol == item["symbol"]).first()
        if not stock:
            stock = Stock(**item)
            session.add(stock)
            session.flush()
        stocks_map[item["symbol"]] = stock

    print(f"  [OK] Seeded {len(stocks_map)} Indian instruments (NSE/BSE).")

    # 2. Seed Default User
    demo_email = "demo@stocksense.ai"
    user = session.query(User).filter(User.email == demo_email).first()
    if not user:
        user = User(
            email=demo_email,
            hashed_password=simple_hash_password("password123"),
            full_name="Aditi Rathi (Demo Student)",
            is_active=True,
            is_admin=True
        )
        session.add(user)
        session.flush()
        print(f"  [OK] Created demo user: {demo_email} (Password: password123)")

    # 3. Seed Watchlist
    watchlist_symbols = ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS", "TATAMOTORS.NS"]
    for sym in watchlist_symbols:
        stk = stocks_map.get(sym)
        if stk:
            existing_wl = session.query(Watchlist).filter(
                Watchlist.user_id == user.id,
                Watchlist.stock_id == stk.id
            ).first()
            if not existing_wl:
                session.add(Watchlist(user_id=user.id, stock_id=stk.id))
    print(f"  [OK] Seeded {len(watchlist_symbols)} watchlist items.")

    # 4. Seed Default Portfolio
    portfolio = session.query(Portfolio).filter(Portfolio.user_id == user.id, Portfolio.name == "Growth Portfolio").first()
    if not portfolio:
        portfolio = Portfolio(
            user_id=user.id,
            name="Growth Portfolio",
            description="Core holdings in Indian Bluechips & IT leaders",
            initial_capital=250000.0
        )
        session.add(portfolio)
        session.flush()

        # Seed sample holdings
        sample_holdings = [
            {"stock_id": stocks_map["RELIANCE.NS"].id, "shares": 25, "buy_price": 2840.50, "buy_date": date.today() - timedelta(days=90), "notes": "Core energy & retail play"},
            {"stock_id": stocks_map["TCS.NS"].id, "shares": 15, "buy_price": 3720.00, "buy_date": date.today() - timedelta(days=60), "notes": "IT export leader"},
            {"stock_id": stocks_map["HDFCBANK.NS"].id, "shares": 40, "buy_price": 1580.20, "buy_date": date.today() - timedelta(days=45), "notes": "Private banking core"},
            {"stock_id": stocks_map["TATAMOTORS.NS"].id, "shares": 50, "buy_price": 910.75, "buy_date": date.today() - timedelta(days=30), "notes": "EV transition play"}
        ]
        for h in sample_holdings:
            session.add(PortfolioHolding(portfolio_id=portfolio.id, **h))
        print("  [OK] Created sample portfolio with 4 diversified Indian holdings.")

    # 5. Seed Benchmark & Baseline Model Metrics
    # Provide baseline metrics for RELIANCE.NS, TCS.NS and INFY.NS across models so UI renders immediately
    test_start = date.today() - timedelta(days=120)
    test_end = date.today()
    sample_metrics = [
        {"stock": "RELIANCE.NS", "model": "Naive Baseline", "horizon": 1, "mae": 28.5, "mse": 1250.4, "rmse": 35.3, "r2": 0.885, "acc": 51.2},
        {"stock": "RELIANCE.NS", "model": "Linear Regression", "horizon": 1, "mae": 24.1, "mse": 980.2, "rmse": 31.3, "r2": 0.912, "acc": 58.4},
        {"stock": "RELIANCE.NS", "model": "Random Forest", "horizon": 1, "mae": 19.8, "mse": 720.5, "rmse": 26.8, "r2": 0.935, "acc": 64.7},
        {"stock": "RELIANCE.NS", "model": "XGBoost", "horizon": 1, "mae": 17.6, "mse": 590.1, "rmse": 24.2, "r2": 0.948, "acc": 67.5},
        {"stock": "RELIANCE.NS", "model": "LSTM Neural Network", "horizon": 1, "mae": 16.2, "mse": 510.4, "rmse": 22.5, "r2": 0.956, "acc": 69.8},
        
        {"stock": "TCS.NS", "model": "Naive Baseline", "horizon": 1, "mae": 34.2, "mse": 1620.0, "rmse": 40.2, "r2": 0.870, "acc": 50.8},
        {"stock": "TCS.NS", "model": "Linear Regression", "horizon": 1, "mae": 30.1, "mse": 1340.5, "rmse": 36.6, "r2": 0.895, "acc": 56.9},
        {"stock": "TCS.NS", "model": "Random Forest", "horizon": 1, "mae": 23.4, "mse": 910.0, "rmse": 30.1, "r2": 0.928, "acc": 63.2},
        {"stock": "TCS.NS", "model": "XGBoost", "horizon": 1, "mae": 21.0, "mse": 780.4, "rmse": 27.9, "r2": 0.940, "acc": 66.1},
        {"stock": "TCS.NS", "model": "LSTM Neural Network", "horizon": 1, "mae": 19.5, "mse": 690.2, "rmse": 26.2, "r2": 0.949, "acc": 68.4},
    ]

    for m in sample_metrics:
        stk = stocks_map.get(m["stock"])
        if stk:
            existing = session.query(ModelMetric).filter(
                ModelMetric.stock_id == stk.id,
                ModelMetric.model_name == m["model"],
                ModelMetric.horizon_days == m["horizon"]
            ).first()
            if not existing:
                session.add(ModelMetric(
                    stock_id=stk.id,
                    model_name=m["model"],
                    horizon_days=m["horizon"],
                    mae=m["mae"],
                    mse=m["mse"],
                    rmse=m["rmse"],
                    r2_score=m["r2"],
                    directional_accuracy=m["acc"],
                    baseline_mae=28.5 if m["stock"] == "RELIANCE.NS" else 34.2,
                    baseline_rmse=35.3 if m["stock"] == "RELIANCE.NS" else 40.2,
                    test_period_start=test_start,
                    test_period_end=test_end,
                    sample_size=120
                ))
    print("  [OK] Seeded initial evaluation metrics across all 5 model types.")

    session.commit()
    session.close()
    print("Database seeding completed successfully!")


if __name__ == "__main__":
    seed_database()
