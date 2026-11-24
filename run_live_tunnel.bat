@echo off
title StockSense AI - Live Public Sharing
echo ========================================================
echo   StockSense AI - Live Deployment Launcher
echo ========================================================
echo.
echo [1/3] Starting unified backend and AI model server on port 8000...
cd /d "%~dp0"
start "StockSense AI Backend Server" cmd /c "backend\venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000"
timeout /t 3 /nobreak >nul
echo.
echo [2/3] Connecting to global HTTPS public tunnel...
echo.
echo ========================================================
echo ACCESS URLS:
echo   Local Browser:   http://127.0.0.1:8000
echo   Same WiFi (LAN): http://10.58.156.250:8000
echo   Worldwide Live:  See public HTTPS URL below
echo ========================================================
echo.
ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=60 -R 80:127.0.0.1:8000 serveo.net
pause
