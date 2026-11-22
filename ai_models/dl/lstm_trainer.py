"""
LSTM Model Trainer
Handles training loop, validation split, early stopping, and metric evaluation.
"""

from typing import Dict, Any, Tuple
import numpy as np
from ai_models.dl.sequence_generator import SequenceGenerator
from ai_models.dl.lstm_architecture import build_lstm_model, TF_AVAILABLE
from ai_models.ml.model_evaluator import ModelEvaluator


class LSTMTrainer:
    def __init__(self, sequence_length: int = 30, units: int = 50, dropout_rate: float = 0.2):
        self.name = "LSTM Neural Network"
        self.sequence_length = sequence_length
        self.units = units
        self.dropout_rate = dropout_rate
        self.seq_gen = SequenceGenerator(sequence_length=sequence_length)
        self.model = None

    def train_and_evaluate(self, X_train: np.ndarray, y_train: np.ndarray, 
                           X_test: np.ndarray, y_test: np.ndarray) -> Tuple[Any, Dict[str, Any], np.ndarray, np.ndarray]:
        """
        Creates sequences, trains model, and evaluates on chronological test sequences.
        Returns: model, metrics, y_test_seq, y_pred
        """
        # Create sequences
        X_tr_seq, y_tr_seq = self.seq_gen.create_sequences(X_train, y_train)
        X_te_seq, y_te_seq = self.seq_gen.create_sequences(X_test, y_test)

        input_shape = (self.sequence_length, X_train.shape[1])
        self.model = build_lstm_model(input_shape, units=self.units, dropout_rate=self.dropout_rate)

        if TF_AVAILABLE:
            from tensorflow.keras.callbacks import EarlyStopping
            early_stop = EarlyStopping(monitor="val_loss", patience=5, restore_best_weights=True)
            self.model.fit(
                X_tr_seq, y_tr_seq,
                validation_split=0.15,
                epochs=25,
                batch_size=32,
                callbacks=[early_stop],
                verbose=0
            )
            y_pred = self.model.predict(X_te_seq, verbose=0).flatten()
        else:
            self.model.fit(X_tr_seq, y_tr_seq, epochs=15)
            y_pred = self.model.predict(X_te_seq)

        metrics = ModelEvaluator.evaluate(y_te_seq, y_pred)
        metrics["model_name"] = self.name
        metrics["sequence_length"] = self.sequence_length

        return self.model, metrics, y_te_seq, y_pred
