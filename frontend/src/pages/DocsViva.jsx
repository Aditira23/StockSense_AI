import React, { useState } from 'react';
import { 
  BookOpen, HelpCircle, ShieldCheck, Terminal, Cpu, 
  GitBranch, Code2, Database, Award, CheckCircle, ChevronDown, ChevronRight
} from 'lucide-react';

export const DocsViva = () => {
  const [openSection, setOpenSection] = useState('viva_questions');

  const vivaQuestions = [
    {
      q: "1. Why do you use chronological train/test splitting instead of random k-fold cross-validation?",
      a: "Financial time series data is non-stationary and exhibits strong temporal dependencies (autocorrelation). Random shuffling leaks future price momentum, volatility spikes, and trends into the training partition, creating look-ahead bias and artificially inflated performance that fails catastrophically in live market trading. We enforce an 80% chronological train / 20% chronological test split and fit all feature scalers exclusively on the training partition."
    },
    {
      q: "2. Why is the Naive Persistence Baseline (Y_{t+h} = Y_t) mandatory in financial machine learning?",
      a: "According to the Efficient Market Hypothesis (Fama, 1970) and Random Walk Theory, yesterday's closing price is often the strongest single statistical predictor of today's price. If a complex deep learning model achieves 92% R² but has a higher RMSE than simply predicting the previous day's price, it adds zero economic or predictive value. Comparing against the Naive Baseline proves whether ML/DL extract genuine predictive signal."
    },
    {
      q: "3. How are statistical uncertainty intervals calculated for AI predictions?",
      a: "Rather than presenting static or arbitrary percentage bounds, StockSense AI computes 95% statistical confidence intervals using empirical Root Mean Squared Error (RMSE) on out-of-sample chronological test sessions: Lower/Upper = Predicted ± 1.96 × RMSE. This grounds uncertainty in actual historical residual variance."
    },
    {
      q: "4. Explain the difference between Parametric VaR and Historical VaR in the Risk module.",
      a: "Parametric VaR assumes daily logarithmic returns are normally distributed: VaR_95 = -(μ - 1.645·σ). Historical VaR makes zero distributional assumptions and directly samples the empirical 5th percentile of actual returns over the past 252 trading sessions, capturing fat tails (leptokurtosis) and real-world market crashes."
    },
    {
      q: "5. How does the LSTM architecture capture long-term temporal dependencies?",
      a: "Traditional Recurrent Neural Networks (RNNs) suffer from vanishing gradients when backpropagating through long sequences. Our LSTM incorporates Forget Gates (f_t), Input Gates (i_t), and Cell State memory lines (C_t) regulated by sigmoid activations to selectively persist or erase multi-week trends across 30-day sliding windows."
    },
    {
      q: "6. Why does StockSense AI use a stock data provider abstraction layer?",
      a: "Directly coupling machine learning models to a single public API (like Yahoo Finance) creates brittle applications that break when APIs change, rate-limit, or experience outages during an examiner demonstration. Our StockDataProvider service layer abstracts the provider, maintains an intelligent disk cache, handles exchange holidays and market hours, and provides offline calibrated data."
    }
  ];

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="glass-card rounded-2xl p-6 border border-navy-700">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-market-blue/20 text-market-blue">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase bg-market-blue/10 text-market-blue px-2 py-0.5 rounded font-bold">
              Academic Major Project Reference
            </span>
            <h2 className="text-xl font-bold text-white mt-1">
              Project Viva, Mathematical Formulation & Examiner Defense Guide
            </h2>
            <p className="text-xs text-slate-400">
              Department of Information Technology • Final-Year Major Project Examination Guide
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-navy-800 p-1 rounded-xl border border-navy-700 text-xs font-semibold w-fit">
        {[
          { id: 'viva_questions', label: 'Examiner Viva Q&A' },
          { id: 'math_formulas', label: 'Mathematical Formulations' },
          { id: 'architecture', label: 'System Architecture Flow' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setOpenSection(tab.id)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              openSection === tab.id ? 'bg-market-blue text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Section 1: Viva Questions */}
      {openSection === 'viva_questions' && (
        <div className="glass-card rounded-2xl p-6 border border-navy-700 space-y-4">
          <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-market-gold" />
            Core Theoretical Defense for Viva Examination
          </h3>

          <div className="space-y-3">
            {vivaQuestions.map((item, idx) => (
              <div key={idx} className="bg-navy-800/50 border border-navy-750 rounded-xl p-4">
                <h4 className="text-xs font-bold text-market-blue mb-1.5">{item.q}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content Section 2: Mathematical Formulations */}
      {openSection === 'math_formulas' && (
        <div className="glass-card rounded-2xl p-6 border border-navy-700 space-y-6">
          <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-market-green" />
            Mathematical & Statistical Equations
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            
            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750">
              <span className="font-bold text-white block mb-1">1. Capital Asset Pricing Model (Beta - β)</span>
              <p className="text-slate-400 mb-2">Sensitivity relative to benchmark NIFTY 50 index:</p>
              <div className="bg-navy-950 p-3 rounded-lg font-mono text-market-blue text-[11px]">
                β = Cov(R_asset, R_market) / Var(R_market)
              </div>
            </div>

            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750">
              <span className="font-bold text-white block mb-1">2. Value at Risk (Parametric 95%)</span>
              <p className="text-slate-400 mb-2">Maximum expected loss over 1 session with 95% confidence:</p>
              <div className="bg-navy-950 p-3 rounded-lg font-mono text-market-green text-[11px]">
                VaR_0.95 = - (μ - 1.6449 · σ_daily)
              </div>
            </div>

            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750">
              <span className="font-bold text-white block mb-1">3. Directional Accuracy Ratio (MDA)</span>
              <p className="text-slate-400 mb-2">Proportion of correct price direction calls:</p>
              <div className="bg-navy-950 p-3 rounded-lg font-mono text-purple-300 text-[11px]">
                MDA = (1/N) · Σ I( sign(Y_t - Y_t-1) == sign(Ŷ_t - Y_t-1) ) × 100%
              </div>
            </div>

            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750">
              <span className="font-bold text-white block mb-1">4. LSTM Cell State Update</span>
              <p className="text-slate-400 mb-2">Forget and input gate regulation:</p>
              <div className="bg-navy-950 p-3 rounded-lg font-mono text-amber-300 text-[11px]">
                C_t = f_t ⊙ C_t-1 + i_t ⊙ tanh(W_c · [h_t-1, x_t] + b_c)
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Content Section 3: System Architecture Flow */}
      {openSection === 'architecture' && (
        <div className="glass-card rounded-2xl p-6 border border-navy-700 space-y-4">
          <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-purple-400" />
            System Architecture Flow Diagram
          </h3>

          <div className="bg-navy-950 p-6 rounded-xl border border-navy-750 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed">
            <pre>{`
+-----------------------------------------------------------------------------+
|                          REACT 18 VITE FRONTEND                             |
|  - Financial Dashboard  - Stock Explorer   - AI Multi-Horizon Prediction    |
|  - Model Matrix (5x)   - Technical Osc.   - News Sentiment (NLP)           |
|  - Quantitative Risk   - Portfolio P&L    - Dark High-Performance UI       |
+-----------------------------------------------------------------------------+
                                      |  (REST API / JWT Token / JSON)
                                      v
+-----------------------------------------------------------------------------+
|                          FASTAPI PYTHON BACKEND                             |
|  10 Modular Routers: /auth, /stocks, /market, /predictions, /models,        |
|                      /technical, /sentiment, /risk, /portfolio, /watchlist  |
+-----------------------------------------------------------------------------+
         |                                           |
         v                                           v
+-----------------------------+             +---------------------------------+
|   AI / ML / DL PIPELINE     |             |      DATA SERVICE LAYER         |
| - Chronological 80/20 Split |             | - Provider Abstraction Layer    |
| - StandardScaler (Train)    |             | - Rate Limiter & Disk Caching   |
| - Ridge Regression          |             | - Market Status (09:15 - 15:30) |
| - Random Forest Regressor   |             | - Data Provenance & Timestamps  |
| - XGBoost Regressor         |             +---------------------------------+
| - Stacked LSTM (Dropout)    |                              |
| - 95% Confidence Intervals  |                              v
+-----------------------------+             +---------------------------------+
         |                                  |   POSTGRESQL / SQLITE FALLBACK  |
         +--------------------------------->|   11 Relational Tables          |
                                            |   stocksense_db schema          |
                                            +---------------------------------+
            `}</pre>
          </div>
        </div>
      )}

    </div>
  );
};
