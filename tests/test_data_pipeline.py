"""
Unit Tests for Data Pipeline and Feature Engineering
Validates strict chronological ordering and prevention of look-ahead bias.
"""

import pytest
import numpy as np
from ai_models.pipeline.data_pipeline import DataPipeline


def test_chronological_split_isolation():
    pipeline = DataPipeline(symbol="RELIANCE.NS", period="1y")
    X_train, X_test, y_train, y_test, feature_names, meta = pipeline.prepare_dataset(horizon_days=1)

    assert len(X_train) > 0
    assert len(X_test) > 0
    assert len(X_train) == meta["train_samples"]
    assert len(X_test) == meta["test_samples"]

    # Verify chronological ordering: train_end <= test_start
    assert meta["train_end"] <= meta["test_start"], "Lookahead leakage! Train end exceeds test start."


def test_scaler_no_nans():
    pipeline = DataPipeline(symbol="TCS.NS", period="1y")
    X_train, X_test, y_train, y_test, feature_names, meta = pipeline.prepare_dataset(horizon_days=1)

    assert not np.isnan(X_train).any(), "X_train contains NaN values"
    assert not np.isnan(X_test).any(), "X_test contains NaN values"
    assert not np.isnan(y_train).any(), "y_train contains NaN values"
    assert not np.isnan(y_test).any(), "y_test contains NaN values"


def test_features_count():
    pipeline = DataPipeline(symbol="INFY.NS", period="1y")
    X_train, X_test, y_train, y_test, feature_names, meta = pipeline.prepare_dataset(horizon_days=1)

    assert len(feature_names) == X_train.shape[1]
    assert "close" in feature_names
    assert "rsi_14" in feature_names
    assert "macd" in feature_names
