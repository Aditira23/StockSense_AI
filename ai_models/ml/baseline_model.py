"""
Naive Persistence Baseline Model
Predicts the last observed closing price: Y_{t+h} = Y_t
"""

from typing import Dict, Any
import numpy as np
from ai_models.ml.model_evaluator import ModelEvaluator


class BaselineModel:
    def __init__(self, name: str = "Naive Baseline"):
        self.name = name

    def predict(self, X_test: np.ndarray, close_idx: int = 3) -> np.ndarray:
        """
        Extracts the unscaled closing price from the feature array (or expects previous close).
        """
        # If unscaled close is at column 3 ('close')
        if X_test.ndim == 2 and X_test.shape[1] > close_idx:
            return X_test[:, close_idx]
        return np.ones(len(X_test))

    def evaluate(self, y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, Any]:
        return ModelEvaluator.evaluate(y_true, y_pred)
