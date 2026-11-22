"""
AI Prediction Service Layer
Provides multi-model, multi-horizon price forecasting with statistical uncertainty intervals.
"""

from typing import Dict, Any, List
from datetime import datetime, date, timedelta
from pathlib import Path
import joblib
import numpy as np
import pandas as pd

from backend.app.services.stock_data_service import stock_data_service
from ai_models.pipeline.data_pipeline import DataPipeline
from ai_models.ml.baseline_model import BaselineModel
from ai_models.ml.linear_regression import LinearRegressionModel
from ai_models.ml.random_forest import RandomForestModel
from ai_models.ml.xgboost_model import XGBoostModel
from ai_models.dl.lstm_trainer import LSTMTrainer

SAVED_MODELS_DIR = Path(__file__).resolve().parent.parent.parent.parent / "ai_models" / "saved_models"


class PredictionService:
    def __init__(self):
        self.supported_models = [
            "Linear Regression",
            "Random Forest",
            "XGBoost",
            "LSTM Neural Network"
        ]

    def predict_price(self, symbol: str, horizon_days: int = 1, model_name: str = "Random Forest") -> Dict[str, Any]:
        """
        Executes inference for given stock, model, and horizon.
        Calculates statistically estimated 95% confidence intervals based on test RMSE.
        """
        # 1. Prepare pipeline dataset
        pipeline = DataPipeline(symbol=symbol, period="2y")
        X_train, X_test, y_train, y_test, feature_names, meta = pipeline.prepare_dataset(horizon_days=horizon_days)

        current_price = meta["last_close"]

        # 2. Select & fit/load model
        if model_name == "Linear Regression":
            model = LinearRegressionModel()
            model.train(X_train, y_train)
            test_preds = model.predict(X_test)
            metrics = model.evaluate(X_test, y_test)
        elif model_name == "Random Forest":
            model = RandomForestModel(n_estimators=100)
            model.train(X_train, y_train)
            test_preds = model.predict(X_test)
            metrics = model.evaluate(X_test, y_test)
        elif model_name == "XGBoost":
            model = XGBoostModel(n_estimators=100)
            model.train(X_train, y_train)
            test_preds = model.predict(X_test)
            metrics = model.evaluate(X_test, y_test)
        else:  # LSTM Neural Network
            trainer = LSTMTrainer(sequence_length=20)
            _, metrics, y_test_seq, test_preds = trainer.train_and_evaluate(X_train, y_train, X_test, y_test)
            y_test = y_test_seq

        # Predict future point using latest feature vector
        latest_features = X_test[-1:]
        if model_name == "LSTM Neural Network":
            # For LSTM sequence
            seq = X_test[-20:].reshape(1, 20, X_test.shape[1])
            predicted_price = float(model.predict(seq)[0]) if hasattr(model, "predict") else float(test_preds[-1])
        else:
            predicted_price = float(model.predict(latest_features)[0])

        # Direction and bounds
        price_change = predicted_price - current_price
        price_change_pct = (price_change / current_price) * 100

        # Statistical Uncertainty Interval: 95% CI = Predicted ± 1.96 * RMSE
        rmse = metrics.get("rmse", 25.0)
        lower_bound = max(0.0, predicted_price - 1.96 * rmse)
        upper_bound = predicted_price + 1.96 * rmse

        # Target date calculation
        now = datetime.now()
        target_date = now + timedelta(days=horizon_days * (7/5))  # Adjusted for weekends

        # Historical comparison chart (last 30 test days)
        n_chart = min(30, len(y_test), len(test_preds))
        chart_points = []
        test_dates = meta["test_dates"][-n_chart:]
        recent_actual = y_test[-n_chart:]
        recent_preds = test_preds[-n_chart:]

        for d_str, act, pred in zip(test_dates, recent_actual, recent_preds):
            chart_points.append({
                "date": d_str,
                "actual": round(float(act), 2),
                "predicted": round(float(pred), 2),
                "lower_bound": round(float(pred) - 1.96 * rmse, 2),
                "upper_bound": round(float(pred) + 1.96 * rmse, 2)
            })

        # Add future projection point
        chart_points.append({
            "date": target_date.strftime("%Y-%m-%d"),
            "actual": None,
            "predicted": round(predicted_price, 2),
            "lower_bound": round(lower_bound, 2),
            "upper_bound": round(upper_bound, 2)
        })

        return {
            "symbol": symbol,
            "model_name": model_name,
            "horizon_days": horizon_days,
            "current_price": round(current_price, 2),
            "predicted_price": round(predicted_price, 2),
            "predicted_change": round(price_change, 2),
            "predicted_change_percent": round(price_change_pct, 2),
            "target_date": target_date.strftime("%d-%b-%Y"),
            "lower_bound": round(lower_bound, 2),
            "upper_bound": round(upper_bound, 2),
            "confidence_level": 95.0,
            "evaluation_metrics": metrics,
            "historical_chart": chart_points,
            "model_limitations": [
                "Machine learning and deep learning models forecast based on historical price patterns and statistical momentum.",
                "Predictions do not account for sudden exogenous shocks, geopolitical events, breaking earnings announcements, or regulatory policy shifts.",
                "Uncertainty intervals expand non-linearly over longer forecasting horizons due to compounding error variance."
            ]
        }


prediction_service = PredictionService()
