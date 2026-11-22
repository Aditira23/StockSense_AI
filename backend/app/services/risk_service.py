"""
Quantitative Risk Analysis Service
Calculates Volatility, Maximum Drawdown, Beta against NIFTY 50, and Value at Risk (VaR).
"""

from typing import Dict, Any, List
import pandas as pd
import numpy as np
from scipy import stats
from backend.app.services.stock_data_service import stock_data_service


class RiskService:
    def __init__(self, risk_free_rate: float = 0.065):
        # RBI Repo Rate benchmark in India (~6.5%)
        self.risk_free_rate = risk_free_rate

    def calculate_risk_metrics(self, symbol: str, benchmark_symbol: str = "^NSEI") -> Dict[str, Any]:
        """Calculates comprehensive statistical risk profile for an Indian stock."""
        # 1. Fetch asset and benchmark data (1 year)
        stock_df = stock_data_service.fetch_history(symbol, period="1y")
        bench_df = stock_data_service.fetch_history(benchmark_symbol, period="1y")

        # Compute daily returns
        stock_df["return"] = stock_df["close"].pct_change()
        bench_df["bench_return"] = bench_df["close"].pct_change()

        # Merge on date
        merged = pd.merge(
            stock_df[["date", "close", "return"]],
            bench_df[["date", "bench_return"]],
            on="date",
            how="inner"
        ).dropna()

        stock_returns = merged["return"]
        bench_returns = merged["bench_return"]

        # 2. Annualized Volatility
        daily_vol = stock_returns.std()
        annualized_vol = daily_vol * np.sqrt(252)

        bench_daily_vol = bench_returns.std()
        bench_annualized_vol = bench_daily_vol * np.sqrt(252)

        # 3. Beta Calculation: Cov(Rs, Rm) / Var(Rm)
        covariance = np.cov(stock_returns, bench_returns)[0][1]
        benchmark_variance = np.var(bench_returns)
        beta = covariance / benchmark_variance if benchmark_variance > 0 else 1.0

        # 4. Sharpe Ratio
        annualized_return = stock_returns.mean() * 252
        sharpe_ratio = (annualized_return - self.risk_free_rate) / annualized_vol if annualized_vol > 0 else 0.0

        # 5. Maximum Drawdown & Drawdown Series
        closes = merged["close"].values
        cumulative_max = np.maximum.accumulate(closes)
        drawdowns = (closes - cumulative_max) / cumulative_max
        max_drawdown = float(np.min(drawdowns))

        drawdown_series = []
        for d, dd, c in zip(merged["date"], drawdowns, closes):
            drawdown_series.append({
                "date": d.strftime("%d %b") if isinstance(d, pd.Timestamp) else str(d),
                "drawdown": round(float(dd) * 100, 2),
                "price": round(float(c), 2)
            })

        # 6. Value at Risk (VaR)
        # Parametric VaR = - (mean + z * std)
        # 95% confidence -> z = 1.645, 99% confidence -> z = 2.326
        mean_ret = stock_returns.mean()
        var_95_param = -(mean_ret - 1.6449 * daily_vol)
        var_99_param = -(mean_ret - 2.3263 * daily_vol)

        # Historical Simulation VaR
        var_95_hist = -float(np.percentile(stock_returns, 5))
        var_99_hist = -float(np.percentile(stock_returns, 1))

        # 7. Returns Distribution Histogram
        hist_counts, bin_edges = np.histogram(stock_returns * 100, bins=20)
        returns_distribution = []
        for i in range(len(hist_counts)):
            bin_label = f"{bin_edges[i]:.1f}% to {bin_edges[i+1]:.1f}%"
            returns_distribution.append({
                "bin": bin_label,
                "count": int(hist_counts[i]),
                "frequency": round(float(hist_counts[i]) / len(stock_returns), 4)
            })

        return {
            "symbol": symbol,
            "benchmark_symbol": benchmark_symbol,
            "annualized_volatility": round(float(annualized_vol) * 100, 2),
            "benchmark_volatility": round(float(bench_annualized_vol) * 100, 2),
            "beta": round(float(beta), 2),
            "sharpe_ratio": round(float(sharpe_ratio), 2),
            "max_drawdown": round(abs(max_drawdown) * 100, 2),
            "var_95_parametric": round(float(var_95_param) * 100, 2),
            "var_95_historical": round(float(var_95_hist) * 100, 2),
            "var_99_parametric": round(float(var_99_param) * 100, 2),
            "var_assumptions": (
                "Parametric VaR assumes normally distributed daily logarithmic returns with stationary variance over a 1-day horizon. "
                "Historical VaR uses the empirical 5th percentile of the past 252 trading sessions without distribution assumptions."
            ),
            "returns_distribution": returns_distribution,
            "drawdown_series": drawdown_series[-100:]  # Last 100 trading days
        }


risk_service = RiskService()
