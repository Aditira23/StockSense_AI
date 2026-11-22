"""
Sliding Window Sequence Generator for LSTM Time-Series Forecasting
"""

from typing import Tuple
import numpy as np


class SequenceGenerator:
    def __init__(self, sequence_length: int = 30):
        self.sequence_length = sequence_length

    def create_sequences(self, data: np.ndarray, target: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """
        Transforms 2D tabular features into 3D LSTM tensor:
        Output shape: (num_samples, sequence_length, num_features)
        """
        X_seq, y_seq = [], []
        n_samples = len(data)

        if n_samples <= self.sequence_length:
            raise ValueError(f"Data length ({n_samples}) must exceed sequence_length ({self.sequence_length})")

        for i in range(self.sequence_length, n_samples):
            X_seq.append(data[i - self.sequence_length:i])
            y_seq.append(target[i])

        return np.array(X_seq, dtype=np.float32), np.array(y_seq, dtype=np.float32)
