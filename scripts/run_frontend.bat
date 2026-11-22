@echo off
echo =======================================================================
echo StockSense AI - Launching React Vite Frontend
echo =======================================================================

cd /d "%~dp0\..\frontend"

echo Starting Vite Dev Server on http://localhost:5173 ...
call npm run dev
pause
