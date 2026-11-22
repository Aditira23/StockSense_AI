@echo off
echo =======================================================================
echo StockSense AI - Automated Test Suite Execution (Pytest)
echo =======================================================================

cd /d "%~dp0\.."

set PYTHONPATH=%CD%

echo Running Database Diagnostics...
call backend\venv\Scripts\python database\test_connection.py

echo.
echo Executing Pytest Test Suite...
call backend\venv\Scripts\python -m pytest tests/ -v
pause
