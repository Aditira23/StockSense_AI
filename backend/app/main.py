"""
StockSense AI - FastAPI Main Application Entry Point
Advanced Final-Year B.Tech Information Technology Major Project
"""

import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.core.config import settings
from backend.app.core.database import create_all_tables, init_engine
from database.seed_data import seed_database

# Import all 10 routers
from backend.app.api import (
    auth, stocks, market, predictions, models,
    technical, sentiment, risk, portfolio, watchlist
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("stocksense.main")

app = FastAPI(
    title=settings.APP_NAME,
    description="AI-Powered Indian Stock Market Analysis, Prediction and Decision Support System",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Facilitates local Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(auth.router)
app.include_router(stocks.router)
app.include_router(market.router)
app.include_router(predictions.router)
app.include_router(models.router)
app.include_router(technical.router)
app.include_router(sentiment.router)
app.include_router(risk.router)
app.include_router(portfolio.router)
app.include_router(watchlist.router)


@app.on_event("startup")
def on_startup():
    logger.info("Initializing StockSense AI Database & Seed Data...")
    try:
        create_all_tables()
        seed_database()
        logger.info("Startup initialization complete. Ready to serve requests.")
    except Exception as e:
        logger.error(f"Error during startup initialization: {e}")


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "system": "StockSense AI",
        "version": "1.0.0",
        "market": "Indian Stock Market (NSE/BSE)"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
