"""
Risk Analysis Router
Calculates Beta, Sharpe Ratio, Maximum Drawdown, and Value at Risk (VaR).
"""

from fastapi import APIRouter, Query, HTTPException
from backend.app.schemas.schemas import RiskResponse
from backend.app.services.risk_service import risk_service

router = APIRouter(prefix="/api/risk", tags=["Risk Analysis"])


@router.get("/{symbol}", response_model=RiskResponse)
def get_risk(
    symbol: str,
    benchmark: str = Query("^NSEI", description="Benchmark index symbol (default: ^NSEI - NIFTY 50)")
):
    try:
        return risk_service.calculate_risk_metrics(symbol.upper(), benchmark.upper())
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Risk calculation failed: {str(e)}")
