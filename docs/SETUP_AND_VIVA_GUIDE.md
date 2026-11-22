# StockSense AI — Setup, Deployment & Viva Defense Guide

## Quick Start on Windows 10/11

StockSense AI is located at:
```
Desktop/StockSense_AI/
```

### 1. Automated One-Click Setup
In PowerShell or Command Prompt, navigate to `StockSense_AI/scripts/`:

```cmd
cd Desktop\StockSense_AI\scripts
setup_environment.bat
```
This script automatically:
1. Creates the Python virtual environment in `backend/venv`
2. Installs all Python dependencies from `backend/requirements.txt`
3. Installs all React packages in `frontend/`
4. Initializes and seeds the database with Indian stocks

---

### 2. Running the System

Open two command prompt windows:

#### Window 1: Start Backend (FastAPI)
```cmd
cd Desktop\StockSense_AI\scripts
run_backend.bat
```
Backend runs at: **`http://127.0.0.1:8000`**  
Interactive API Docs: **`http://127.0.0.1:8000/docs`**

#### Window 2: Start Frontend (React + Vite)
```cmd
cd Desktop\StockSense_AI\scripts
run_frontend.bat
```
Frontend runs at: **`http://localhost:5173`**

---

### 3. PostgreSQL & pgAdmin Setup (Optional)
If you wish to run with native PostgreSQL:
1. Open pgAdmin 4.
2. Create database named `stocksense_db`.
3. Set password in `backend/.env`:
   ```env
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/stocksense_db
   ```
4. Run:
   ```cmd
   python database/test_connection.py
   python database/seed_data.py
   ```
*Note*: If PostgreSQL is not active, the system automatically falls back to `backend/stocksense.db` with 100% feature parity.

---

### 4. Running Model Training Pipeline
To retrain ML and LSTM models across Indian stocks:
```cmd
cd Desktop\StockSense_AI\scripts
train_models.bat
```

### 5. Running Automated Pytest Suite
```cmd
cd Desktop\StockSense_AI\scripts
test_system.bat
```

---

## Technical Demonstration Checklist for Viva
1. **Show Dashboard**: Highlight live NIFTY 50 and SENSEX ticker, market hours indicator (09:15 - 15:30 IST), and selected stock card.
2. **Demonstrate AI Prediction**: Select `RELIANCE.NS`, switch horizon to 5 Trading Days, pick `Random Forest` and `LSTM`, and explain the 95% statistical confidence intervals.
3. **Show Model Comparison Matrix**: Point out the Naive Baseline vs Linear Regression vs Random Forest vs XGBoost vs LSTM, explaining MAE, RMSE, and Directional Accuracy.
4. **Show Technical Indicators**: Toggle between RSI, MACD, Moving Averages, and Bollinger Bands. Highlight the educational disclaimer.
5. **Demonstrate Risk Analysis**: Explain the 1-Day 95% VaR and Beta relative to NIFTY 50.
6. **Show PostgreSQL Schema**: Present the 11 tables in `database/schema.sql` and the composite unique constraint on `historical_prices(stock_id, date, interval)`.
