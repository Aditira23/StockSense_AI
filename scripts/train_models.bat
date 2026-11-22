@echo off
echo =======================================================================
echo StockSense AI - Training All Machine Learning and LSTM Models
echo =======================================================================

cd /d "%~dp0\.."

set PYTHONPATH=%CD%

echo Executing master training pipeline...
call backend\venv\Scripts\python ai_models\train_all.py
pause
