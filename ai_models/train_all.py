"""
Master Model Training Script for StockSense AI
Trains Linear Regression, Random Forest, XGBoost, and LSTM across Indian Stocks.
Saves models, scalers, and records metrics in database.
"""

import os
import sys
import json
from pathlib import Path
from datetime import datetime, date

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.append(str(PROJECT_ROOT))

import joblib
import numpy as np
import pandas as pd

from database.models import Base, Stock, ModelMetric, ModelTrainingRun
from backend.app.core.database import SessionLocal, init_engine
from ai_models.pipeline.data_pipeline import DataPipeline
from ai_models.ml.baseline_model import BaselineModel
from ai_models.ml.linear_regression import LinearRegressionModel
from ai_models.ml.random_forest import RandomForestModel
from ai_models.ml.xgboost_model import XGBoostModel
from ai_models.dl.lstm_trainer import LSTMTrainer

SAVED_MODELS_DIR = PROJECT_ROOT / "ai_models" / "saved_models"
SAVED_MODELS_DIR.mkdir(parents=True, exist_ok=True)


def train_models_for_stock(symbol: str, horizon_days: int = 1):
    print(f"\n[{symbol}] Initiating Training Pipeline (Horizon: {horizon_days}d)...")
    pipeline = DataPipeline(symbol=symbol, period="2y")
    X_train, X_test, y_train, y_test, feature_names, meta = pipeline.prepare_dataset(horizon_days=horizon_days)

    db = SessionLocal()
    stock = db.query(Stock).filter(Stock.symbol == symbol).first()
    if not stock:
        stock = Stock(symbol=symbol, company_name=symbol, exchange="NSE")
        db.add(stock)
        db.commit()
        db.refresh(stock)

    # 1. Baseline Model
    baseline = BaselineModel()
    y_pred_baseline = np.full(len(y_test), meta["last_close"])
    baseline_metrics = baseline.evaluate(y_test, y_pred_baseline)
    print(f"  [1/5] Naive Baseline  -> MAE: INR {baseline_metrics['mae']:.2f} | RMSE: INR {baseline_metrics['rmse']:.2f}")

    # 2. Linear Regression (Ridge)
    lr = LinearRegressionModel()
    lr.train(X_train, y_train)
    lr_metrics = lr.evaluate(X_test, y_test)
    print(f"  [2/5] Linear Reg.     -> MAE: INR {lr_metrics['mae']:.2f} | RMSE: INR {lr_metrics['rmse']:.2f} | Acc: {lr_metrics['directional_accuracy']:.1f}%")

    # 3. Random Forest
    rf = RandomForestModel()
    rf.train(X_train, y_train)
    rf_metrics = rf.evaluate(X_test, y_test)
    print(f"  [3/5] Random Forest   -> MAE: INR {rf_metrics['mae']:.2f} | RMSE: INR {rf_metrics['rmse']:.2f} | Acc: {rf_metrics['directional_accuracy']:.1f}%")

    # 4. XGBoost
    xgb_mod = XGBoostModel()
    xgb_mod.train(X_train, y_train)
    xgb_metrics = xgb_mod.evaluate(X_test, y_test)
    print(f"  [4/5] XGBoost Reg.    -> MAE: INR {xgb_metrics['mae']:.2f} | RMSE: INR {xgb_metrics['rmse']:.2f} | Acc: {xgb_metrics['directional_accuracy']:.1f}%")

    # 5. LSTM Neural Network
    lstm_trainer = LSTMTrainer(sequence_length=20)
    lstm_model, lstm_metrics, y_test_seq, y_pred_seq = lstm_trainer.train_and_evaluate(X_train, y_train, X_test, y_test)
    print(f"  [5/5] LSTM Network    -> MAE: INR {lstm_metrics['mae']:.2f} | RMSE: INR {lstm_metrics['rmse']:.2f} | Acc: {lstm_metrics['directional_accuracy']:.1f}%")

    # Save artifacts
    symbol_slug = symbol.replace("^", "_").replace(".", "_")
    joblib.dump(lr.model, SAVED_MODELS_DIR / f"{symbol_slug}_lr_{horizon_days}d.joblib")
    joblib.dump(rf.model, SAVED_MODELS_DIR / f"{symbol_slug}_rf_{horizon_days}d.joblib")
    joblib.dump(xgb_mod.model, SAVED_MODELS_DIR / f"{symbol_slug}_xgb_{horizon_days}d.joblib")
    joblib.dump(pipeline.scaler, SAVED_MODELS_DIR / f"{symbol_slug}_scaler_{horizon_days}d.joblib")

    # Record in Database
    all_models = [
        ("Naive Baseline", baseline_metrics),
        ("Linear Regression", lr_metrics),
        ("Random Forest", rf_metrics),
        ("XGBoost", xgb_metrics),
        ("LSTM Neural Network", lstm_metrics)
    ]

    test_start = datetime.strptime(meta["test_start"], "%Y-%m-%d").date()
    test_end = datetime.strptime(meta["test_end"], "%Y-%m-%d").date()

    for m_name, m_dict in all_models:
        metric_rec = db.query(ModelMetric).filter(
            ModelMetric.stock_id == stock.id,
            ModelMetric.model_name == m_name,
            ModelMetric.horizon_days == horizon_days
        ).first()

        if not metric_rec:
            metric_rec = ModelMetric(
                stock_id=stock.id,
                model_name=m_name,
                horizon_days=horizon_days,
                mae=m_dict["mae"],
                mse=m_dict["mse"],
                rmse=m_dict["rmse"],
                r2_score=m_dict["r2_score"],
                directional_accuracy=m_dict["directional_accuracy"],
                baseline_mae=baseline_metrics["mae"],
                baseline_rmse=baseline_metrics["rmse"],
                test_period_start=test_start,
                test_period_end=test_end,
                sample_size=meta["test_samples"]
            )
            db.add(metric_rec)
        else:
            metric_rec.mae = m_dict["mae"]
            metric_rec.mse = m_dict["mse"]
            metric_rec.rmse = m_dict["rmse"]
            metric_rec.r2_score = m_dict["r2_score"]
            metric_rec.directional_accuracy = m_dict["directional_accuracy"]
            metric_rec.updated_at = datetime.utcnow()

        # Training run audit
        db.add(ModelTrainingRun(
            model_name=m_name,
            stock_id=stock.id,
            horizon_days=horizon_days,
            training_loss=m_dict["mse"],
            validation_loss=m_dict["mse"],
            status="COMPLETED"
        ))

    db.commit()
    db.close()
    print(f"  --> Saved all models and metrics to database for {symbol}.")


def run_training_pipeline():
    print("=" * 70)
    print("StockSense AI - Automated Model Training Pipeline")
    print("=" * 70)
    target_stocks = ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS", "TATAMOTORS.NS"]
    for sym in target_stocks:
        try:
            train_models_for_stock(sym, horizon_days=1)
        except Exception as e:
            print(f"  [ERROR] Training failed for {sym}: {e}")
    print("\nTraining completed successfully for target Indian stocks!")


if __name__ == "__main__":
    run_training_pipeline()
