"""
StockSense AI - FastAPI Main Application Entry Point
Advanced Final-Year B.Tech Information Technology Major Project
"""

import logging
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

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


# Serve React Frontend in Production
FRONTEND_DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api/") or full_path == "api":
            raise HTTPException(status_code=404, detail="API endpoint not found")
        if full_path in ("docs", "redoc", "openapi.json"):
            raise HTTPException(status_code=404, detail="Not Found")
            
        file_path = FRONTEND_DIST / full_path
        if full_path and file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(FRONTEND_DIST / "index.html")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
