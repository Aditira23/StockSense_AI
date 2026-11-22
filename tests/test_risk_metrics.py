"""
Unit Tests for Quantitative Risk Analysis
Validates mathematical properties of Beta, Volatility, Maximum Drawdown, and VaR.
"""

import pytest
import numpy as np
import pandas as pd
from backend.app.services.risk_service import risk_service


def test_risk_metrics_structure():
    res = risk_service.calculate_risk_metrics("RELIANCE.NS", "^NSEI")
    assert "annualized_volatility" in res
    assert "beta" in res
    assert "max_drawdown" in res
    assert "var_95_parametric" in res
    assert "var_95_historical" in res
    assert "var_99_parametric" in res
    assert "returns_distribution" in res
    assert "drawdown_series" in res


def test_var_monotonicity():
    res = risk_service.calculate_risk_metrics("TCS.NS", "^NSEI")
    var_95 = res["var_95_parametric"]
    var_99 = res["var_99_parametric"]
    # 99% confidence risk threshold must be greater than or equal to 95%
    assert var_99 >= var_95, f"VaR 99% ({var_99}) must be >= VaR 95% ({var_95})"


def test_max_drawdown_bounds():
    res = risk_service.calculate_risk_metrics("INFY.NS", "^NSEI")
    mdd = res["max_drawdown"]
    assert 0.0 <= mdd <= 100.0, f"Max drawdown ({mdd}%) must be within [0, 100]"


def test_beta_reasonable_range():
    res = risk_service.calculate_risk_metrics("HDFCBANK.NS", "^NSEI")
    beta = res["beta"]
    # Large-cap equities typically possess Beta between 0.2 and 2.5
    assert 0.1 <= beta <= 3.0, f"Beta ({beta}) out of expected bounds"
