"""
Data Pipeline & Chronological Feature Engineering
Strictly enforces chronological data splitting and avoids look-ahead bias.
"""

from typing import Tuple, Dict, Any, List
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from backend.app.services.stock_data_service import stock_data_service
from backend.app.services.indicator_service import indicator_service


class DataPipeline:
    def __init__(self, symbol: str, period: str = "2y"):
        self.symbol = symbol
        self.period = period
        self.scaler = StandardScaler()

    def prepare_dataset(self, horizon_days: int = 1) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, List[str], Dict[str, Any]]:
        """
        Builds feature matrix X and target vector y with chronological 80/20 train/test split.
        Returns: X_train_scaled, X_test_scaled, y_train, y_test, feature_names, metadata
        """
        # 1. Fetch historical OHLCV data
        df = stock_data_service.fetch_history(self.symbol, period=self.period)
        if df.empty or len(df) < 80:
            raise ValueError(f"Insufficient historical data for symbol {self.symbol} (rows: {len(df)})")

        # 2. Enrich with technical indicators
        df_ind = indicator_service.compute_all_indicators(df)

        # 3. Create Lagged Features & Financial Ratios
        close = df_ind["close"]
        vol = df_ind["volume"]

        df_ind["lag_1"] = close.shift(1)
        df_ind["lag_2"] = close.shift(2)
        df_ind["lag_5"] = close.shift(5)

        df_ind["ret_1d"] = close.pct_change(1)
        df_ind["ret_5d"] = close.pct_change(5)
        df_ind["ret_10d"] = close.pct_change(10)

        df_ind["price_to_sma20"] = close / df_ind["sma_20"].replace(0, np.nan)
        df_ind["sma20_to_sma50"] = df_ind["sma_20"] / df_ind["sma_50"].replace(0, np.nan)

        df_ind["vol_to_vol_sma20"] = vol / vol.rolling(20).mean().replace(0, np.nan)

        # 4. Target variable: Future closing price at horizon h
        df_ind["target"] = close.shift(-horizon_days)

        feature_cols = [
            "open", "high", "low", "close", "volume",
            "lag_1", "lag_2", "lag_5",
            "ret_1d", "ret_5d", "ret_10d",
            "rsi_14", "macd", "macd_signal", "macd_hist",
            "price_to_sma20", "sma20_to_sma50", "volatility_20d", "vol_to_vol_sma20"
        ]

        # Drop rows with NaN strictly for the features and target used
        cols_to_check = feature_cols + ["target", "date"]
        cleaned_df = df_ind.dropna(subset=cols_to_check).copy()
        if len(cleaned_df) < 30:
            raise ValueError(f"Cleaned dataset too small after dropping NaNs ({len(cleaned_df)} rows)")

        X = cleaned_df[feature_cols].values
        y = cleaned_df["target"].values
        dates = cleaned_df["date"].values

        # 5. Strict Chronological Split (80% train, 20% test)
        split_idx = int(len(X) * 0.8)

        X_train, X_test = X[:split_idx], X[split_idx:]
        y_train, y_test = y[:split_idx], y[split_idx:]

        dates_train = dates[:split_idx]
        dates_test = dates[split_idx:]

        # 6. Fit scaler ONLY on training data to prevent data leakage
        self.scaler.fit(X_train)
        X_train_scaled = self.scaler.transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)

        metadata = {
            "symbol": self.symbol,
            "horizon_days": horizon_days,
            "total_samples": len(X),
            "train_samples": len(X_train),
            "test_samples": len(X_test),
            "train_start": str(dates_train[0])[:10],
            "train_end": str(dates_train[-1])[:10],
            "test_start": str(dates_test[0])[:10],
            "test_end": str(dates_test[-1])[:10],
            "last_close": float(close.iloc[-1]),
            "feature_names": feature_cols,
            "test_dates": [str(d)[:10] for d in dates_test]
        }

        return X_train_scaled, X_test_scaled, y_train, y_test, feature_cols, metadata
