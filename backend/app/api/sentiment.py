"""
Sentiment Analysis Router
Fetches financial news headlines and scores sentiment using VADER + financial lexicon.
"""

from fastapi import APIRouter
from backend.app.schemas.schemas import SentimentResponse
from backend.app.services.sentiment_service import sentiment_service

router = APIRouter(prefix="/api/sentiment", tags=["Sentiment Analysis"])


@router.get("/{symbol}", response_model=SentimentResponse)
def get_sentiment(symbol: str):
    return sentiment_service.get_stock_sentiment(symbol.upper())
