"""
Technical Indicators Router
Calculates RSI, MACD, SMA, EMA, and Bollinger Bands with educational context.
"""

from fastapi import APIRouter, Query, HTTPException
from backend.app.schemas.schemas import TechnicalSummary
from backend.app.services.stock_data_service import stock_data_service
from backend.app.services.indicator_service import indicator_service

router = APIRouter(prefix="/api/technical", tags=["Technical Analysis"])


@router.get("/indicators/{symbol}", response_model=TechnicalSummary)
def get_indicators(symbol: str):
    df = stock_data_service.fetch_history(symbol.upper(), period="1y")
    if df.empty:
        raise HTTPException(status_code=404, detail=f"No price data available for {symbol}")

    summary = indicator_service.get_summary(symbol.upper(), df)
    return summary
