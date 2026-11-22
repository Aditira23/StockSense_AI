# StockSense AI — REST API Specification

**Base URL**: `http://127.0.0.1:8000/api`  
**Interactive Swagger UI**: `http://127.0.0.1:8000/docs`  
**ReDoc**: `http://127.0.0.1:8000/redoc`  

---

## 1. Authentication Router (`/api/auth`)

### `POST /api/auth/register`
Creates a new user profile and initializes default portfolio.
- **Request Body**:
  ```json
  {
    "full_name": "Aditi Rathi",
    "email": "student@college.edu",
    "password": "password123"
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "user": { "id": 1, "email": "student@college.edu", "full_name": "Aditi Rathi" }
  }
  ```

### `POST /api/auth/login`
Authenticates credentials and returns JWT bearer token.

### `GET /api/auth/me`
Retrieves authenticated user details from JWT token.

---

## 2. Stocks & Market Data (`/api/stocks` & `/api/market`)

### `GET /api/stocks`
Lists all active Indian securities.
- **Query Parameters**:
  - `search` (optional string): Symbol or company name.
  - `exchange` (optional string): `NSE` or `BSE`.

### `GET /api/stocks/{symbol}/quote`
Returns live/delayed quote, 52-week extremes, day change, and provenance.

### `GET /api/stocks/{symbol}/history`
Returns chronological OHLCV series.
- **Query Parameters**:
  - `period`: `1mo`, `3mo`, `6mo`, `1y`, `5y`
  - `interval`: `1d`

### `GET /api/market/overview`
Returns NIFTY 50, BSE SENSEX, NSE market operating hours status, and Top Gainers/Losers.

---

## 3. AI Predictions (`/api/predictions`)

### `POST /api/predictions/predict`
Generates multi-model future price forecast.
- **Request Body**:
  ```json
  {
    "symbol": "RELIANCE.NS",
    "horizon_days": 1,
    "model_name": "Random Forest"
  }
  ```
- **Response**:
  ```json
  {
    "symbol": "RELIANCE.NS",
    "model_name": "Random Forest",
    "horizon_days": 1,
    "current_price": 2850.50,
    "predicted_price": 2872.10,
    "predicted_change": 21.60,
    "predicted_change_percent": 0.76,
    "target_date": "23-Nov-2026",
    "lower_bound": 2824.70,
    "upper_bound": 2919.50,
    "confidence_level": 95.0,
    "evaluation_metrics": { "mae": 19.8, "rmse": 26.8, "directional_accuracy": 64.7 },
    "historical_chart": [ ... ],
    "model_limitations": [ ... ]
  }
  ```

---

## 4. Model Comparison (`/api/models`)

### `GET /api/models/comparison`
Returns side-by-side performance matrix for Naive Baseline, Linear Regression, Random Forest, XGBoost, and LSTM.
- **Query Parameters**: `symbol`, `horizon_days`

---

## 5. Technical Indicators (`/api/technical`)

### `GET /api/technical/indicators/{symbol}`
Calculates RSI (14), MACD (12, 26, 9), SMA (20, 50, 200), EMA (12, 26), and Bollinger Bands.

---

## 6. Financial Sentiment (`/api/sentiment`)

### `GET /api/sentiment/{symbol}`
Aggregates financial news headlines and scores sentiment polarity (-1.0 to +1.0).

---

## 7. Quantitative Risk Analysis (`/api/risk`)

### `GET /api/risk/{symbol}`
Computes Annualized Volatility, Beta vs. NIFTY 50, Maximum Drawdown, and Value at Risk (VaR 95% & 99%).

---

## 8. Portfolio & Watchlist (`/api/portfolio` & `/api/watchlist`)

- `GET /api/portfolio`: Current user portfolio valuation and sector allocation.
- `POST /api/portfolio/holdings`: Add investment holding.
- `DELETE /api/portfolio/holdings/{id}`: Remove holding.
- `GET /api/watchlist`: User tracked stocks.
- `POST /api/watchlist/toggle`: Add/remove stock.
