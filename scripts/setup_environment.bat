@echo off
echo =======================================================================
echo StockSense AI - Environment Setup & Installation Script
echo Windows 10/11 Compatible
echo =======================================================================

cd /d "%~dp0\.."

echo [1/4] Checking Python Virtual Environment...
if not exist "backend\venv\Scripts\python.exe" (
    echo Creating virtual environment at backend\venv...
    py -m venv backend\venv
)

echo [2/4] Installing Python Backend Dependencies...
call backend\venv\Scripts\pip install -r backend\requirements.txt

echo [3/4] Installing React Frontend Dependencies...
cd frontend
call npm install
cd ..

echo [4/4] Initializing Database & Seed Data...
call backend\venv\Scripts\python database\seed_data.py

echo =======================================================================
echo Setup Completed Successfully!
echo Run 'run_backend.bat' and 'run_frontend.bat' to launch the system.
echo =======================================================================
pause
