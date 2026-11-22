-- =============================================================================
-- StockSense AI - Database Schema Definition (PostgreSQL)
-- Project: AI-Powered Indian Stock Market Analysis, Prediction and Decision Support System
-- Target Database: stocksense_db
-- =============================================================================

-- Ensure clean setup (uncomment for fresh reset)
-- DROP SCHEMA IF EXISTS public CASCADE;
-- CREATE SCHEMA public;

-- Enable UUID extension if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. USERS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- -----------------------------------------------------------------------------
-- 2. STOCKS TABLE (Instrument Master for NSE and BSE)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stocks (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(30) UNIQUE NOT NULL,          -- e.g. RELIANCE.NS, TCS.NS, SBIN.BO
    company_name VARCHAR(255) NOT NULL,
    exchange VARCHAR(10) NOT NULL,               -- NSE or BSE
    sector VARCHAR(100),
    industry VARCHAR(100),
    currency VARCHAR(10) DEFAULT 'INR' NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    market_cap_category VARCHAR(50),             -- Large Cap, Mid Cap, Small Cap
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_stocks_symbol ON stocks(symbol);
CREATE INDEX IF NOT EXISTS idx_stocks_exchange ON stocks(exchange);

-- -----------------------------------------------------------------------------
-- 3. HISTORICAL_PRICES TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS historical_prices (
    id BIGSERIAL PRIMARY KEY,
    stock_id INTEGER NOT NULL REFERENCES stocks(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    open NUMERIC(14, 4) NOT NULL,
    high NUMERIC(14, 4) NOT NULL,
    low NUMERIC(14, 4) NOT NULL,
    close NUMERIC(14, 4) NOT NULL,
    adj_close NUMERIC(14, 4),
    volume BIGINT NOT NULL,
    interval VARCHAR(10) DEFAULT '1d' NOT NULL,   -- '1d', '1wk', '1mo'
    data_source VARCHAR(50) DEFAULT 'yfinance',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_stock_date_interval UNIQUE(stock_id, date, interval),
    CONSTRAINT chk_price_positive CHECK (open >= 0 AND high >= 0 AND low >= 0 AND close >= 0)
);

CREATE INDEX IF NOT EXISTS idx_historical_prices_stock_date ON historical_prices(stock_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_historical_prices_date ON historical_prices(date DESC);

-- -----------------------------------------------------------------------------
-- 4. PREDICTIONS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS predictions (
    id BIGSERIAL PRIMARY KEY,
    stock_id INTEGER NOT NULL REFERENCES stocks(id) ON DELETE CASCADE,
    model_name VARCHAR(50) NOT NULL,              -- 'Linear Regression', 'Random Forest', 'XGBoost', 'LSTM'
    horizon_days INTEGER NOT NULL,                -- 1 (Next Day), 5, 20
    target_date DATE NOT NULL,
    predicted_price NUMERIC(14, 4) NOT NULL,
    lower_bound NUMERIC(14, 4),                   -- Statistically estimated uncertainty interval
    upper_bound NUMERIC(14, 4),
    confidence_level NUMERIC(5, 2) DEFAULT 95.00,
    features_used JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_predictions_stock_model ON predictions(stock_id, model_name, horizon_days);
CREATE INDEX IF NOT EXISTS idx_predictions_target_date ON predictions(target_date);

-- -----------------------------------------------------------------------------
-- 5. MODEL_METRICS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS model_metrics (
    id SERIAL PRIMARY KEY,
    stock_id INTEGER NOT NULL REFERENCES stocks(id) ON DELETE CASCADE,
    model_name VARCHAR(50) NOT NULL,
    horizon_days INTEGER NOT NULL,
    mae NUMERIC(10, 4) NOT NULL,
    mse NUMERIC(12, 4) NOT NULL,
    rmse NUMERIC(10, 4) NOT NULL,
    r2_score NUMERIC(8, 4) NOT NULL,
    directional_accuracy NUMERIC(6, 2) NOT NULL,  -- Percentage (0.00 to 100.00)
    baseline_mae NUMERIC(10, 4),                  -- Naive persistence baseline comparison
    baseline_rmse NUMERIC(10, 4),
    test_period_start DATE NOT NULL,
    test_period_end DATE NOT NULL,
    sample_size INTEGER NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_stock_model_horizon UNIQUE(stock_id, model_name, horizon_days)
);

CREATE INDEX IF NOT EXISTS idx_model_metrics_stock ON model_metrics(stock_id);

-- -----------------------------------------------------------------------------
-- 6. PORTFOLIOS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS portfolios (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    initial_capital NUMERIC(14, 2) DEFAULT 100000.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_portfolios_user ON portfolios(user_id);

-- -----------------------------------------------------------------------------
-- 7. PORTFOLIO_HOLDINGS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS portfolio_holdings (
    id SERIAL PRIMARY KEY,
    portfolio_id INTEGER NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
    stock_id INTEGER NOT NULL REFERENCES stocks(id) ON DELETE RESTRICT,
    shares INTEGER NOT NULL CHECK (shares > 0),
    buy_price NUMERIC(14, 4) NOT NULL CHECK (buy_price > 0),
    buy_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_holdings_portfolio ON portfolio_holdings(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_holdings_stock ON portfolio_holdings(stock_id);

-- -----------------------------------------------------------------------------
-- 8. WATCHLISTS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS watchlists (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stock_id INTEGER NOT NULL REFERENCES stocks(id) ON DELETE CASCADE,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_user_stock_watchlist UNIQUE(user_id, stock_id)
);

CREATE INDEX IF NOT EXISTS idx_watchlists_user ON watchlists(user_id);

-- -----------------------------------------------------------------------------
-- 9. NEWS_ARTICLES TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS news_articles (
    id BIGSERIAL PRIMARY KEY,
    stock_id INTEGER REFERENCES stocks(id) ON DELETE SET NULL,
    headline TEXT NOT NULL,
    summary TEXT,
    source VARCHAR(100) NOT NULL,                -- 'Economic Times', 'Moneycontrol', 'Yahoo Finance'
    url TEXT,
    published_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_news_stock ON news_articles(stock_id);
CREATE INDEX IF NOT EXISTS idx_news_published ON news_articles(published_at DESC);

-- -----------------------------------------------------------------------------
-- 10. SENTIMENT_RESULTS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sentiment_results (
    id BIGSERIAL PRIMARY KEY,
    article_id BIGINT NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
    sentiment_label VARCHAR(20) NOT NULL,        -- 'POSITIVE', 'NEGATIVE', 'NEUTRAL'
    sentiment_score NUMERIC(6, 4) NOT NULL,      -- Range: -1.0000 to +1.0000
    compound_score NUMERIC(6, 4),
    confidence NUMERIC(5, 4),
    analyzed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_sentiment_score CHECK (sentiment_score >= -1.0 AND sentiment_score <= 1.0)
);

CREATE INDEX IF NOT EXISTS idx_sentiment_article ON sentiment_results(article_id);

-- -----------------------------------------------------------------------------
-- 11. MODEL_TRAINING_RUNS TABLE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS model_training_runs (
    id SERIAL PRIMARY KEY,
    model_name VARCHAR(50) NOT NULL,
    stock_id INTEGER NOT NULL REFERENCES stocks(id) ON DELETE CASCADE,
    horizon_days INTEGER NOT NULL,
    training_loss NUMERIC(12, 6),
    validation_loss NUMERIC(12, 6),
    hyperparameters JSONB,
    epochs_trained INTEGER,
    status VARCHAR(30) DEFAULT 'COMPLETED',       -- 'STARTED', 'COMPLETED', 'FAILED'
    trained_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_training_runs_stock ON model_training_runs(stock_id, model_name);
