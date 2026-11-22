"""
Stocks & Market Data Router
Endpoints for Instrument Master, Stock Quotes, and Historical OHLCV Series.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
import pandas as pd

from backend.app.core.database import get_db
from backend.app.schemas.schemas import StockResponse, StockDetailResponse, OHLCVItem
from backend.app.services.stock_data_service import stock_data_service
from database.models import Stock

router = APIRouter(prefix="/api/stocks", tags=["Stocks"])


@router.get("", response_model=List[StockResponse])
def get_stocks(
    search: Optional[str] = Query(None, description="Search by symbol or company name"),
    exchange: Optional[str] = Query(None, description="Filter by exchange (NSE/BSE)"),
    db: Session = Depends(get_db)
):
    query = db.query(Stock).filter(Stock.is_active == True)
    if search:
        search_fmt = f"%{search.strip()}%"
        query = query.filter((Stock.symbol.ilike(search_fmt)) | (Stock.company_name.ilike(search_fmt)))
    if exchange:
        query = query.filter(Stock.exchange == exchange.upper())
    return query.all()


@router.get("/{symbol}/quote", response_model=StockDetailResponse)
def get_quote(symbol: str, db: Session = Depends(get_db)):
    stock = db.query(Stock).filter(Stock.symbol == symbol.upper()).first()
    quote = stock_data_service.get_stock_quote(symbol.upper())

    return {
        "id": stock.id if stock else 0,
        "symbol": symbol.upper(),
        "company_name": stock.company_name if stock else symbol.upper(),
        "exchange": stock.exchange if stock else "NSE",
        "sector": stock.sector if stock else "General",
        "industry": stock.industry if stock else "Financial Markets",
        "market_cap_category": stock.market_cap_category if stock else "Large Cap",
        "currency": "INR",
        "is_active": True,
        **quote
    }


@router.get("/{symbol}/history", response_model=List[OHLCVItem])
def get_history(
    symbol: str,
    period: str = Query("1y", description="Timeframe: 1mo, 3mo, 6mo, 1y, 2y, 5y"),
    interval: str = Query("1d", description="Interval: 1d, 1wk")
):
    df = stock_data_service.fetch_history(symbol.upper(), period=period, interval=interval)
    if df.empty:
        raise HTTPException(status_code=404, detail=f"No historical records found for {symbol}")

    results = []
    prev_close = None
    for _, row in df.iterrows():
        c = float(row["close"])
        change = round(c - prev_close, 2) if prev_close is not None else 0.0
        pct = round((change / prev_close) * 100, 2) if prev_close else 0.0
        prev_close = c

        results.append({
            "date": row["date"].strftime("%Y-%m-%d") if isinstance(row["date"], pd.Timestamp) else str(row["date"]),
            "open": round(float(row["open"]), 2),
            "high": round(float(row["high"]), 2),
            "low": round(float(row["low"]), 2),
            "close": round(c, 2),
            "volume": int(row["volume"]),
            "change": change,
            "change_percent": pct
        })
    return results
