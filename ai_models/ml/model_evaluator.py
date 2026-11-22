"""
Model Evaluator
Calculates standard regression metrics: MAE, MSE, RMSE, R-squared, and Directional Accuracy.
"""

from typing import Dict, Any
import numpy as np


class ModelEvaluator:
    @staticmethod
    def evaluate(y_true: np.ndarray, y_pred: np.ndarray, y_prev: np.ndarray = None) -> Dict[str, float]:
        """
        Computes regression and financial directional metrics.
        - MAE: Mean Absolute Error (in ₹)
        - MSE: Mean Squared Error
        - RMSE: Root Mean Squared Error (in ₹)
        - R2: Coefficient of Determination
        - Directional Accuracy: Percentage of correct direction predictions (up/down)
        """
        y_true = np.asarray(y_true, dtype=float)
        y_pred = np.asarray(y_pred, dtype=float)

        mae = float(np.mean(np.abs(y_true - y_pred)))
        mse = float(np.mean((y_true - y_pred) ** 2))
        rmse = float(np.sqrt(mse))

        # R-squared
        ss_res = np.sum((y_true - y_pred) ** 2)
        ss_tot = np.sum((y_true - np.mean(y_true)) ** 2)
        r2 = float(1 - (ss_res / ss_tot)) if ss_tot > 0 else 0.0

        # Directional Accuracy
        # If previous price is provided, test if sign(predicted - prev) == sign(actual - prev)
        if y_prev is not None and len(y_prev) == len(y_true):
            y_prev = np.asarray(y_prev, dtype=float)
            actual_dir = np.sign(y_true - y_prev)
            pred_dir = np.sign(y_pred - y_prev)
            correct_dir = np.sum(actual_dir == pred_dir)
            dir_acc = float((correct_dir / len(y_true)) * 100)
        else:
            # Fallback: Consecutive step directional accuracy
            actual_step = np.diff(y_true)
            pred_step = np.diff(y_pred)
            if len(actual_step) > 0:
                correct_dir = np.sum(np.sign(actual_step) == np.sign(pred_step))
                dir_acc = float((correct_dir / len(actual_step)) * 100)
            else:
                dir_acc = 50.0

        return {
            "mae": round(mae, 4),
            "mse": round(mse, 4),
            "rmse": round(rmse, 4),
            "r2_score": round(r2, 4),
            "directional_accuracy": round(dir_acc, 2)
        }
