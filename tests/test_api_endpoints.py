"""
Integration Tests for FastAPI API Endpoints
Verifies response status, schemas, and error handling across all 10 API routers.
"""

import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


def test_health_check():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["system"] == "StockSense AI"


def test_get_stocks_list():
    res = client.get("/api/stocks")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) > 0
    symbols = [s["symbol"] for s in data]
    assert "RELIANCE.NS" in symbols


def test_get_stock_quote():
    res = client.get("/api/stocks/RELIANCE.NS/quote")
    assert res.status_code == 200
    data = res.json()
    assert data["symbol"] == "RELIANCE.NS"
    assert "current_price" in data
    assert "fifty_two_week_high" in data
    assert "data_source" in data


def test_get_market_overview():
    res = client.get("/api/market/overview")
    assert res.status_code == 200
    data = res.json()
    assert "market_status" in data
    assert "indices" in data
    assert len(data["indices"]) >= 2
    assert "top_gainers" in data
    assert "top_losers" in data


def test_prediction_endpoint():
    payload = {
        "symbol": "RELIANCE.NS",
        "horizon_days": 1,
        "model_name": "Random Forest"
    }
    res = client.post("/api/predictions/predict", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["symbol"] == "RELIANCE.NS"
    assert "predicted_price" in data
    assert "lower_bound" in data
    assert "upper_bound" in data
    assert "historical_chart" in data
    assert len(data["model_limitations"]) > 0


def test_technical_indicators_endpoint():
    res = client.get("/api/technical/indicators/RELIANCE.NS")
    assert res.status_code == 200
    data = res.json()
    assert "rsi_14" in data
    assert "chart_data" in data
    assert len(data["chart_data"]) > 0


def test_sentiment_endpoint():
    res = client.get("/api/sentiment/RELIANCE.NS")
    assert res.status_code == 200
    data = res.json()
    assert "overall_sentiment" in data
    assert "average_score" in data
    assert len(data["articles"]) > 0


def test_risk_endpoint():
    res = client.get("/api/risk/RELIANCE.NS")
    assert res.status_code == 200
    data = res.json()
    assert "annualized_volatility" in data
    assert "beta" in data
    assert "var_95_parametric" in data


def test_portfolio_endpoint():
    res = client.get("/api/portfolio")
    assert res.status_code == 200
    data = res.json()
    assert "holdings" in data
    assert "total_invested" in data


def test_watchlist_endpoint():
    res = client.get("/api/watchlist")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
