"""
Linear Regression / Ridge Regressor for Financial Time Series
"""

from typing import Dict, Any
import numpy as np
from sklearn.linear_model import Ridge
from ai_models.ml.model_evaluator import ModelEvaluator


class LinearRegressionModel:
    def __init__(self, alpha: float = 1.0):
        self.name = "Linear Regression"
        self.model = Ridge(alpha=alpha, random_state=42)

    def train(self, X_train: np.ndarray, y_train: np.ndarray):
        self.model.fit(X_train, y_train)

    def predict(self, X: np.ndarray) -> np.ndarray:
        return self.model.predict(X)

    def evaluate(self, X_test: np.ndarray, y_test: np.ndarray) -> Dict[str, Any]:
        y_pred = self.predict(X_test)
        metrics = ModelEvaluator.evaluate(y_test, y_pred)
        metrics["model_name"] = self.name
        return metrics
