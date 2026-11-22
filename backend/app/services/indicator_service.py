"""
Technical Analysis Service Layer
Calculates RSI, MACD, Moving Averages, Bollinger Bands, and Educational Indicators.
"""

from typing import Dict, Any, List
import pandas as pd
import numpy as np


class IndicatorService:
    @staticmethod
    def calculate_sma(series: pd.Series, period: int) -> pd.Series:
        return series.rolling(window=period).mean()

    @staticmethod
    def calculate_ema(series: pd.Series, period: int) -> pd.Series:
        return series.ewm(span=period, adjust=False).mean()

    @staticmethod
    def calculate_rsi(series: pd.Series, period: int = 14) -> pd.Series:
        delta = series.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()
        rs = gain / loss.replace(0, np.nan)
        rsi = 100 - (100 / (1 + rs))
        return rsi.fillna(50)

    @staticmethod
    def calculate_macd(series: pd.Series, fast: int = 12, slow: int = 26, signal: int = 9) -> Dict[str, pd.Series]:
        ema_fast = series.ewm(span=fast, adjust=False).mean()
        ema_slow = series.ewm(span=slow, adjust=False).mean()
        macd_line = ema_fast - ema_slow
        signal_line = macd_line.ewm(span=signal, adjust=False).mean()
        histogram = macd_line - signal_line
        return {
            "macd": macd_line,
            "signal": signal_line,
            "histogram": histogram
        }

    @staticmethod
    def calculate_bollinger_bands(series: pd.Series, period: int = 20, std_dev: float = 2.0) -> Dict[str, pd.Series]:
        middle = series.rolling(window=period).mean()
        std = series.rolling(window=period).std()
        upper = middle + (std_dev * std)
        lower = middle - (std_dev * std)
        return {
            "upper": upper,
            "middle": middle,
            "lower": lower
        }

    def compute_all_indicators(self, df: pd.DataFrame) -> pd.DataFrame:
        """Enriches OHLCV DataFrame with all technical analysis indicators."""
        df_out = df.copy()
        close = df_out["close"]

        # Moving Averages
        df_out["sma_20"] = self.calculate_sma(close, 20)
        df_out["sma_50"] = self.calculate_sma(close, 50)
        df_out["sma_200"] = self.calculate_sma(close, 200)
        df_out["ema_12"] = self.calculate_ema(close, 12)
        df_out["ema_26"] = self.calculate_ema(close, 26)

        # RSI
        df_out["rsi_14"] = self.calculate_rsi(close, 14)

        # MACD
        macd_dict = self.calculate_macd(close, 12, 26, 9)
        df_out["macd"] = macd_dict["macd"]
        df_out["macd_signal"] = macd_dict["signal"]
        df_out["macd_hist"] = macd_dict["histogram"]

        # Bollinger Bands
        bb_dict = self.calculate_bollinger_bands(close, 20, 2.0)
        df_out["bb_upper"] = bb_dict["upper"]
        df_out["bb_middle"] = bb_dict["middle"]
        df_out["bb_lower"] = bb_dict["lower"]

        # Volatility
        daily_returns = close.pct_change()
        df_out["volatility_20d"] = daily_returns.rolling(20).std() * np.sqrt(252)

        return df_out

    def get_summary(self, symbol: str, df: pd.DataFrame) -> Dict[str, Any]:
        """Provides high-level qualitative interpretation with strict disclaimers."""
        df_ind = self.compute_all_indicators(df)
        latest = df_ind.iloc[-1]

        rsi_val = float(latest["rsi_14"]) if pd.notnull(latest["rsi_14"]) else 50.0
        if rsi_val > 70:
            rsi_condition = "Overbought (Potential Exhaustion Zone)"
        elif rsi_val < 30:
            rsi_condition = "Oversold (Potential Rebound Zone)"
        else:
            rsi_condition = "Neutral Momentum (30 - 70 Range)"

        macd_hist = float(latest["macd_hist"]) if pd.notnull(latest["macd_hist"]) else 0.0
        macd_trend = "Bullish Momentum" if macd_hist > 0 else "Bearish Momentum"

        sma_50 = float(latest["sma_50"]) if pd.notnull(latest["sma_50"]) else float(latest["close"])
        price = float(latest["close"])
        ma_trend = "Above 50-Day SMA (Bullish Trend)" if price >= sma_50 else "Below 50-Day SMA (Bearish Trend)"

        # Prepare chart series (last 120 days)
        recent_df = df_ind.tail(120).copy()
        chart_data = []
        for _, row in recent_df.iterrows():
            chart_data.append({
                "date": row["date"].strftime("%d %b") if isinstance(row["date"], pd.Timestamp) else str(row["date"]),
                "price": round(float(row["close"]), 2),
                "rsi": round(float(row["rsi_14"]), 2) if pd.notnull(row["rsi_14"]) else None,
                "macd": round(float(row["macd"]), 2) if pd.notnull(row["macd"]) else None,
                "macd_signal": round(float(row["macd_signal"]), 2) if pd.notnull(row["macd_signal"]) else None,
                "macd_hist": round(float(row["macd_hist"]), 2) if pd.notnull(row["macd_hist"]) else None,
                "sma_20": round(float(row["sma_20"]), 2) if pd.notnull(row["sma_20"]) else None,
                "sma_50": round(float(row["sma_50"]), 2) if pd.notnull(row["sma_50"]) else None,
                "sma_200": round(float(row["sma_200"]), 2) if pd.notnull(row["sma_200"]) else None,
                "ema_12": round(float(row["ema_12"]), 2) if pd.notnull(row["ema_12"]) else None,
                "ema_26": round(float(row["ema_26"]), 2) if pd.notnull(row["ema_26"]) else None,
                "bb_upper": round(float(row["bb_upper"]), 2) if pd.notnull(row["bb_upper"]) else None,
                "bb_middle": round(float(row["bb_middle"]), 2) if pd.notnull(row["bb_middle"]) else None,
                "bb_lower": round(float(row["bb_lower"]), 2) if pd.notnull(row["bb_lower"]) else None,
                "volume": int(row["volume"])
            })

        return {
            "symbol": symbol,
            "current_price": round(price, 2),
            "rsi_14": round(rsi_val, 2),
            "rsi_condition": rsi_condition,
            "macd_trend": macd_trend,
            "ma_trend": ma_trend,
            "volatility_20d": round(float(latest["volatility_20d"]) * 100, 2) if pd.notnull(latest["volatility_20d"]) else 18.5,
            "educational_disclaimer": (
                "Educational Disclaimer: Technical analysis indicators reflect historical price relationships and momentum. "
                "They do not constitute guaranteed buy or sell signals or financial advice."
            ),
            "chart_data": chart_data
        }


indicator_service = IndicatorService()
