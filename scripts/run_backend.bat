@echo off
echo =======================================================================
echo StockSense AI - Launching FastAPI Backend Server
echo =======================================================================

cd /d "%~dp0\.."

set PYTHONPATH=%CD%

echo Starting Uvicorn on http://127.0.0.1:8000 ...
call backend\venv\Scripts\python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
pause
