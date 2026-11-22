"""
AI Predictions Router
Multi-Model, Multi-Horizon Price Forecasting Endpoints.
"""

from fastapi import APIRouter, HTTPException
from backend.app.schemas.schemas import PredictionRequest, PredictionResponse
from backend.app.services.prediction_service import prediction_service

router = APIRouter(prefix="/api/predictions", tags=["AI Predictions"])


@router.post("/predict", response_model=PredictionResponse)
def get_prediction(req: PredictionRequest):
    if req.horizon_days not in [1, 5, 20]:
        raise HTTPException(
            status_code=400,
            detail="Supported prediction horizons are 1, 5, or 20 trading days."
        )

    valid_models = ["Linear Regression", "Random Forest", "XGBoost", "LSTM Neural Network"]
    model_name = req.model_name or "Random Forest"
    if model_name not in valid_models:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid model '{model_name}'. Choose from: {valid_models}"
        )

    try:
        res = prediction_service.predict_price(
            symbol=req.symbol.upper(),
            horizon_days=req.horizon_days,
            model_name=model_name
        )
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
