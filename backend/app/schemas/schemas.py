"""
Pydantic v2 Request & Response Schemas for StockSense AI
"""

from typing import List, Optional, Dict, Any
from datetime import datetime, date
from pydantic import BaseModel, EmailStr, Field


# -----------------------------------------------------------------------------
# Auth & User Schemas
# -----------------------------------------------------------------------------
class UserRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=2)


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    is_active: bool
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True


# -----------------------------------------------------------------------------
# Stock Schemas
# -----------------------------------------------------------------------------
class StockBase(BaseModel):
    symbol: str
    company_name: str
    exchange: str
    sector: Optional[str] = None
    industry: Optional[str] = None
    market_cap_category: Optional[str] = None


class StockResponse(StockBase):
    id: int
    currency: str
    is_active: bool

    class Config:
        from_attributes = True


class OHLCVItem(BaseModel):
    date: str
    open: float
    high: float
    low: float
    close: float
    volume: int
    change: Optional[float] = None
    change_percent: Optional[float] = None


class StockDetailResponse(StockResponse):
    current_price: float
    day_change: float
    day_change_percent: float
    previous_close: float
    day_high: float
    day_low: float
    fifty_two_week_high: float
    fifty_two_week_low: float
    volume: int
    data_source: str
    last_updated: str
    is_delayed: bool = True
    market_status: str


# -----------------------------------------------------------------------------
# Market Overview Schemas
# -----------------------------------------------------------------------------
class IndexSummary(BaseModel):
    name: str
    symbol: str
    current_value: float
    change: float
    change_percent: float
    is_positive: bool


class MarketOverviewResponse(BaseModel):
    market_status: str  # OPEN, CLOSED, PRE-OPEN
    market_time_ist: str
    indices: List[IndexSummary]
    top_gainers: List[Dict[str, Any]]
    top_losers: List[Dict[str, Any]]
    most_active: List[Dict[str, Any]]


# -----------------------------------------------------------------------------
# AI Prediction Schemas
# -----------------------------------------------------------------------------
class PredictionRequest(BaseModel):
    symbol: str
    horizon_days: int = 1  # 1, 5, 20
    model_name: Optional[str] = "Random Forest"


class PredictionDataPoint(BaseModel):
    date: str
    actual: Optional[float] = None
    predicted: float
    lower_bound: Optional[float] = None
    upper_bound: Optional[float] = None


class PredictionResponse(BaseModel):
    symbol: str
    model_name: str
    horizon_days: int
    current_price: float
    predicted_price: float
    predicted_change: float
    predicted_change_percent: float
    target_date: str
    lower_bound: float
    upper_bound: float
    confidence_level: float
    evaluation_metrics: Dict[str, Any]
    historical_chart: List[PredictionDataPoint]
    model_limitations: List[str]


# -----------------------------------------------------------------------------
# Model Comparison Schemas
# -----------------------------------------------------------------------------
class ModelMetricItem(BaseModel):
    model_name: str
    horizon_days: int
    mae: float
    mse: float
    rmse: float
    r2_score: float
    directional_accuracy: float
    baseline_mae: Optional[float] = None
    baseline_rmse: Optional[float] = None
    sample_size: int
    test_period_start: str
    test_period_end: str


class ModelComparisonResponse(BaseModel):
    symbol: str
    horizon_days: int
    models: List[ModelMetricItem]
    best_model_by_rmse: str
    best_model_by_accuracy: str


# -----------------------------------------------------------------------------
# Technical Analysis Schemas
# -----------------------------------------------------------------------------
class TechnicalIndicatorItem(BaseModel):
    date: str
    price: float
    rsi: Optional[float] = None
    macd: Optional[float] = None
    macd_signal: Optional[float] = None
    macd_hist: Optional[float] = None
    sma_20: Optional[float] = None
    sma_50: Optional[float] = None
    sma_200: Optional[float] = None
    ema_12: Optional[float] = None
    ema_26: Optional[float] = None
    bb_upper: Optional[float] = None
    bb_middle: Optional[float] = None
    bb_lower: Optional[float] = None
    volume: int


class TechnicalSummary(BaseModel):
    symbol: str
    current_price: float
    rsi_14: float
    rsi_condition: str  # Overbought, Oversold, Neutral
    macd_trend: str     # Bullish, Bearish, Neutral
    ma_trend: str       # Bullish (Price > SMA50), Bearish
    volatility_20d: float
    educational_disclaimer: str
    chart_data: List[TechnicalIndicatorItem]


# -----------------------------------------------------------------------------
# Sentiment Analysis Schemas
# -----------------------------------------------------------------------------
class NewsSentimentItem(BaseModel):
    id: int
    headline: str
    summary: Optional[str] = None
    source: str
    url: Optional[str] = None
    published_at: str
    sentiment_label: str  # POSITIVE, NEGATIVE, NEUTRAL
    sentiment_score: float
    confidence: float


class SentimentResponse(BaseModel):
    symbol: str
    overall_sentiment: str
    average_score: float
    positive_count: int
    neutral_count: int
    negative_count: int
    total_articles: int
    articles: List[NewsSentimentItem]


# -----------------------------------------------------------------------------
# Risk Analysis Schemas
# -----------------------------------------------------------------------------
class RiskResponse(BaseModel):
    symbol: str
    benchmark_symbol: str = "^NSEI"
    annualized_volatility: float
    benchmark_volatility: float
    beta: float
    sharpe_ratio: float
    max_drawdown: float
    var_95_parametric: float
    var_95_historical: float
    var_99_parametric: float
    var_assumptions: str
    returns_distribution: List[Dict[str, Any]]
    drawdown_series: List[Dict[str, Any]]


# -----------------------------------------------------------------------------
# Portfolio & Watchlist Schemas
# -----------------------------------------------------------------------------
class HoldingCreateRequest(BaseModel):
    symbol: str
    shares: int = Field(..., gt=0)
    buy_price: float = Field(..., gt=0)
    buy_date: str
    notes: Optional[str] = None


class HoldingResponse(BaseModel):
    id: int
    symbol: str
    company_name: str
    shares: int
    buy_price: float
    current_price: float
    invested_value: float
    current_value: float
    pnl: float
    pnl_percent: float
    buy_date: str
    notes: Optional[str] = None


class PortfolioResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    total_invested: float
    current_value: float
    total_pnl: float
    total_pnl_percent: float
    holdings: List[HoldingResponse]
    allocation: List[Dict[str, Any]]


class WatchlistToggleRequest(BaseModel):
    symbol: str
