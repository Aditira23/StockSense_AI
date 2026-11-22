# StockSense AI — Database Architecture & Setup Guide

## Overview

The StockSense AI database (`stocksense_db`) is designed for high-performance financial time-series storage, machine learning metric tracking, and multi-user portfolio tracking.

---

## Entity Relationship Overview

The schema includes **11 core entities**:

1. **`users`**: Secure user account details, hashed passwords, access roles.
2. **`stocks`**: Instrument Master for Indian listed companies on NSE and BSE.
3. **`historical_prices`**: Daily OHLCV data with a composite unique constraint on `(stock_id, date, interval)`.
4. **`predictions`**: Multi-horizon AI predictions (1, 5, 20 days) with confidence intervals.
5. **`model_metrics`**: Evaluation benchmarks (MAE, RMSE, R², Directional Accuracy %) comparing ML/DL algorithms against the Naive Baseline.
6. **`portfolios`**: User-created virtual investment portfolios.
7. **`portfolio_holdings`**: Individual positions with purchase price, date, and share quantities.
8. **`watchlists`**: Quick-access tracked stocks for individual users.
9. **`news_articles`**: Financial news headlines, summaries, and publication metadata.
10. **`sentiment_results`**: Polarity scores (-1.0 to +1.0) and classifications (Positive, Negative, Neutral).
11. **`model_training_runs`**: Audit log of model training iterations, hyperparameters, and loss metrics.

---

## Setting Up PostgreSQL & pgAdmin

### Option A: Using Local PostgreSQL (Recommended for Production)

1. Open **pgAdmin 4** or launch `psql` in PowerShell.
2. Create the project database:
   ```sql
   CREATE DATABASE stocksense_db;
   ```
3. Execute the schema file:
   ```bash
   psql -U postgres -d stocksense_db -f database/schema.sql
   ```
4. Set the `DATABASE_URL` environment variable in `backend/.env`:
   ```env
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/stocksense_db
   ```
5. Run the connection test and seed scripts:
   ```bash
   python database/test_connection.py
   python database/seed_data.py
   ```

### Option B: Local SQLite Fallback (Zero Setup)

If PostgreSQL is not running or during rapid offline development, the backend automatically falls back to:
```
backend/stocksense.db
```
All tables, constraints, relationships, and queries are 100% compatible.

---

## Diagnostic Commands

- **Test Connectivity**:
  ```bash
  python database/test_connection.py
  ```
- **Seed Master Data**:
  ```bash
  python database/seed_data.py
  ```
