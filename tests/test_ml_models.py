"""
Unit Tests for Machine Learning and Deep Learning Models
Validates prediction shapes, non-negative errors, and metric formulas.
"""

import pytest
import numpy as np
from ai_models.ml.baseline_model import BaselineModel
from ai_models.ml.linear_regression import LinearRegressionModel
from ai_models.ml.random_forest import RandomForestModel
from ai_models.ml.xgboost_model import XGBoostModel
from ai_models.ml.model_evaluator import ModelEvaluator


@pytest.fixture
def synthetic_train_test_data():
    np.random.seed(42)
    n_train = 80
    n_test = 20
    n_features = 10

    X_train = np.random.randn(n_train, n_features)
    y_train = 100 + X_train[:, 0] * 5 + np.random.randn(n_train) * 2

    X_test = np.random.randn(n_test, n_features)
    y_test = 100 + X_test[:, 0] * 5 + np.random.randn(n_test) * 2

    return X_train, X_test, y_train, y_test


def test_model_evaluator_properties():
    y_true = np.array([100.0, 105.0, 102.0, 108.0])
    y_pred = np.array([99.0, 106.0, 101.0, 110.0])
    metrics = ModelEvaluator.evaluate(y_true, y_pred)

    assert metrics["mae"] >= 0.0
    assert metrics["mse"] >= 0.0
    assert metrics["rmse"] >= metrics["mae"]  # Jensen's inequality: RMSE >= MAE
    assert 0.0 <= metrics["directional_accuracy"] <= 100.0


def test_linear_regression(synthetic_train_test_data):
    X_train, X_test, y_train, y_test = synthetic_train_test_data
    model = LinearRegressionModel()
    model.train(X_train, y_train)
    preds = model.predict(X_test)

    assert len(preds) == len(y_test)
    eval_res = model.evaluate(X_test, y_test)
    assert eval_res["mae"] < 10.0


def test_random_forest(synthetic_train_test_data):
    X_train, X_test, y_train, y_test = synthetic_train_test_data
    model = RandomForestModel(n_estimators=30, max_depth=5)
    model.train(X_train, y_train)
    preds = model.predict(X_test)

    assert len(preds) == len(y_test)
    eval_res = model.evaluate(X_test, y_test)
    assert eval_res["rmse"] > 0.0


def test_xgboost(synthetic_train_test_data):
    X_train, X_test, y_train, y_test = synthetic_train_test_data
    model = XGBoostModel(n_estimators=30, max_depth=3)
    model.train(X_train, y_train)
    preds = model.predict(X_test)

    assert len(preds) == len(y_test)
    eval_res = model.evaluate(X_test, y_test)
    assert eval_res["r2_score"] is not None
