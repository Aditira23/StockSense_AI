"""
Random Forest Regressor for Financial Time Series
"""

from typing import Dict, Any, List
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from ai_models.ml.model_evaluator import ModelEvaluator


class RandomForestModel:
    def __init__(self, n_estimators: int = 100, max_depth: int = 10):
        self.name = "Random Forest"
        self.model = RandomForestRegressor(
            n_estimators=n_estimators,
            max_depth=max_depth,
            random_state=42,
            n_jobs=-1
        )

    def train(self, X_train: np.ndarray, y_train: np.ndarray):
        self.model.fit(X_train, y_train)

    def predict(self, X: np.ndarray) -> np.ndarray:
        return self.model.predict(X)

    def get_feature_importances(self, feature_names: List[str]) -> List[Dict[str, Any]]:
        if not hasattr(self.model, "feature_importances_"):
            return []
        importances = self.model.feature_importances_
        sorted_indices = np.argsort(importances)[::-1]
        return [
            {"feature": feature_names[i], "importance": round(float(importances[i]), 4)}
            for i in sorted_indices
        ]

    def evaluate(self, X_test: np.ndarray, y_test: np.ndarray) -> Dict[str, Any]:
        y_pred = self.predict(X_test)
        metrics = ModelEvaluator.evaluate(y_test, y_pred)
        metrics["model_name"] = self.name
        return metrics
