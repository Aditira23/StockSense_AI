"""
Unit Tests for Technical Analysis Indicators
Validates mathematical correctness of RSI, MACD, Bollinger Bands, and Moving Averages.
"""

import pytest
import numpy as np
import pandas as pd
from backend.app.services.indicator_service import indicator_service


@pytest.fixture
def sample_price_series():
    # 100 synthetic daily closing prices
    np.random.seed(42)
    base = 1000.0
    returns = np.random.normal(0.001, 0.02, 100)
    prices = base * np.cumprod(1 + returns)
    return pd.Series(prices)


@pytest.fixture
def sample_ohlcv_df(sample_price_series):
    n = len(sample_price_series)
    dates = pd.date_range("2026-01-01", periods=n, freq="B")
    closes = sample_price_series.values
    opens = closes * (1 + np.random.normal(0, 0.005, n))
    highs = np.maximum(opens, closes) * 1.01
    lows = np.minimum(opens, closes) * 0.99
    vols = np.random.randint(100000, 1000000, n)
    return pd.DataFrame({
        "date": dates,
        "open": opens,
        "high": highs,
        "low": lows,
        "close": closes,
        "volume": vols
    })


def test_rsi_bounds(sample_price_series):
    rsi = indicator_service.calculate_rsi(sample_price_series, period=14)
    assert len(rsi) == len(sample_price_series)
    valid_rsi = rsi.dropna()
    assert (valid_rsi >= 0.0).all(), "RSI cannot be negative"
    assert (valid_rsi <= 100.0).all(), "RSI cannot exceed 100"


def test_bollinger_bands_ordering(sample_price_series):
    bb = indicator_service.calculate_bollinger_bands(sample_price_series, period=20, std_dev=2.0)
    upper = bb["upper"].dropna()
    middle = bb["middle"].dropna()
    lower = bb["lower"].dropna()

    assert (upper >= middle).all(), "Upper band must be >= middle band"
    assert (middle >= lower).all(), "Middle band must be >= lower band"


def test_macd_computation(sample_price_series):
    macd = indicator_service.calculate_macd(sample_price_series, fast=12, slow=26, signal=9)
    assert "macd" in macd
    assert "signal" in macd
    assert "histogram" in macd
    # Histogram must equal macd - signal
    np.testing.assert_allclose(macd["histogram"], macd["macd"] - macd["signal"], atol=1e-5)


def test_moving_averages(sample_price_series):
    sma20 = indicator_service.calculate_sma(sample_price_series, 20)
    ema12 = indicator_service.calculate_ema(sample_price_series, 12)
    assert len(sma20) == len(sample_price_series)
    assert len(ema12) == len(sample_price_series)
    assert pd.isna(sma20.iloc[18])  # Less than window size
    assert pd.notna(sma20.iloc[19]) # 20th point is computed


def test_compute_all_indicators(sample_ohlcv_df):
    df_enriched = indicator_service.compute_all_indicators(sample_ohlcv_df)
    expected_cols = [
        "sma_20", "sma_50", "sma_200", "ema_12", "ema_26",
        "rsi_14", "macd", "macd_signal", "macd_hist",
        "bb_upper", "bb_middle", "bb_lower", "volatility_20d"
    ]
    for col in expected_cols:
        assert col in df_enriched.columns, f"Missing indicator column: {col}"
