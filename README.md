# StockSense AI — Indian Stock Market Analysis, Prediction and Decision Support System
**Advanced Final-Year B.Tech Information Technology Major Engineering Project**

---

## 🌐 Live Public Access & Deployment Links

| Access Mode | Link / URL | Description |
| :--- | :--- | :--- |
| **Global HTTPS Live Link** | [Open StockSense AI Online](https://e7798c6d51caa27a-49-15-90-4.serveousercontent.com) | Accessible from any browser worldwide (PC, Mac, iPhone, Android) |
| **Local Wi-Fi Network (LAN)** | `http://10.58.156.250:8000` | Open on smartphones and tablets connected to the local Wi-Fi |
| **Interactive API Documentation** | [Swagger UI /docs](https://e7798c6d51caa27a-49-15-90-4.serveousercontent.com/docs) | Complete interactive API explorer with 10 production endpoints |
| **Demo Account Credentials** | Email: `demo@stocksense.ai` \| Password: `password123` | Pre-seeded with sample portfolio and watchlist |

---

## 1. Project Identity & Overview

- **Project Title**: AI-Powered Indian Stock Market Analysis, Prediction and Decision Support System
- **Candidate Name**: Aditi Rathi (TY24ITC051)
- **Academic Degree**: B.Tech Information Technology (Final Year)
- **Primary Exchanges**: National Stock Exchange (NSE) & Bombay Stock Exchange (BSE), India
- **Operating System**: Windows 10/11
- **Development Stack**: React 18, Vite, Tailwind CSS, Recharts, FastAPI, SQLAlchemy, PostgreSQL/SQLite, Scikit-Learn, XGBoost, TensorFlow/Keras LSTM, VADER NLP


---

## 2. Directory Hierarchy

StockSense AI is strictly partitioned into independent, decoupled functional modules:

```
StockSense_AI/
├── frontend/                  # React 18 + Vite + Tailwind CSS + Recharts + Lucide Icons
│   ├── src/
│   │   ├── components/        # Navbar, Sidebar, Layout, StatCards
│   │   ├── pages/             # 9 Dedicated Financial & AI Analytics Views
│   │   ├── services/          # Axios API Services (Auth, Stocks, Predictions, etc.)
│   │   ├── context/           # AuthContext (JWT) & MarketContext (Active Instrument)
│   │   └── utils/             # INR (₹), percentage, and timestamp formatters
├── backend/                   # Python FastAPI Modular Backend
│   ├── app/
│   │   ├── api/               # 10 Independent Routers (/auth, /stocks, /predictions, etc.)
│   │   ├── core/              # Config, Security (Bcrypt/JWT), Database Engine
│   │   ├── schemas/           # Pydantic v2 Request & Response Data Contracts
│   │   └── services/          # Data Provider, Technical, Risk, Sentiment, Predictor
├── database/                  # PostgreSQL DDL, ORM & Seeding
│   ├── schema.sql             # 11 Tables with Primary/Foreign Keys, Check Constraints & Indexes
│   ├── models.py              # SQLAlchemy ORM Models
│   ├── seed_data.py           # Master Instruments & Initial Evaluation Metrics
│   └── test_connection.py     # Database Diagnostics Tool
├── ai_models/                 # Machine Learning & Deep Learning Core
│   ├── pipeline/              # Chronological 80/20 Train/Test Split (No Look-Ahead Bias)
│   ├── ml/                    # Naive Baseline, Ridge Regression, Random Forest, XGBoost
│   ├── dl/                    # Stacked LSTM Network with Dropout & Temporal Sequence Generator
│   ├── saved_models/          # Serialized Model Weights & Feature Scalers
│   └── train_all.py           # Master Automated Training Pipeline
├── docs/                      # Final Year Project Report Summary, API Specs & Viva Guide
├── scripts/                   # One-Click Windows Batch Automation Scripts
└── tests/                     # Automated Pytest Suite (APIs, Indicators, Risk, ML Models)
```

---

## 3. Supported Indian Market Instruments

The instrument master focuses on leading Indian bluechips listed on NSE/BSE:
- `RELIANCE.NS` (Reliance Industries Ltd)
- `TCS.NS` (Tata Consultancy Services Ltd)
- `INFY.NS` (Infosys Ltd)
- `HDFCBANK.NS` (HDFC Bank Ltd)
- `ICICIBANK.NS` (ICICI Bank Ltd)
- `SBIN.NS` (State Bank of India)
- `ITC.NS` (ITC Ltd)
- `TATAMOTORS.NS` (Tata Motors Ltd)
- `WIPRO.NS` (Wipro Ltd)
- `LT.NS` (Larsen & Toubro Ltd)
- Benchmark: `^NSEI` (NIFTY 50) and `^BSESN` (BSE SENSEX)

---

## 4. Quick Start (Windows)

### Automated Setup
```cmd
cd Desktop\StockSense_AI\scripts
setup_environment.bat
```

### Launch Backend Server
```cmd
cd Desktop\StockSense_AI\scripts
run_backend.bat
```
API Documentation available at: **`http://127.0.0.1:8000/docs`**

### Launch Frontend Dashboard
```cmd
cd Desktop\StockSense_AI\scripts
run_frontend.bat
```
Dashboard available at: **`http://localhost:5173`**

### Run Automated Tests
```cmd
cd Desktop\StockSense_AI\scripts
test_system.bat
```

---

## 5. Academic Defense & Examiner Highlights

1. **Chronological Splitting**: No random data shuffling; strictly eliminates future leakage into past training sets.
2. **Naive Persistence Benchmark**: Proof of genuine predictive power over the baseline $Y_{t+h} = Y_t$.
3. **95% Statistical Uncertainty Intervals**: Statistically estimated via out-of-sample RMSE ($Predicted \pm 1.96 \times RMSE$).
4. **Quantitative Risk Modeling**: 1-Day 95% and 99% Value at Risk (Parametric and Historical Simulation) with CAPM Beta against NIFTY 50.
5. **Relational Database Integrity**: 11 normalized tables with unique composite constraints on `historical_prices(stock_id, date, interval)`.
