import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { useUI } from '../context/UIContext';
import { riskAPI } from '../services/api';
import { formatPercent } from '../utils/formatters';
import { 
  ShieldAlert, Activity, AlertTriangle, Info, 
  TrendingDown, TrendingUp, BarChart2, HelpCircle, Sparkles
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend 
} from 'recharts';

export const RiskAnalysis = () => {
  const { selectedSymbol, setSelectedSymbol, stocksList } = useMarket();
  const { isBeginnerMode, setActiveTooltip } = useUI();
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    riskAPI.getRisk(selectedSymbol)
      .then(res => setRiskData(res.data))
      .catch(err => console.error("Risk analysis fetch error:", err))
      .finally(() => setLoading(false));
  }, [selectedSymbol]);

  const drawdownData = riskData?.drawdown_series || [];
  const returnsData = riskData?.returns_distribution || [];

  return (
    <div className="space-y-6">
      
      {/* Header & Controls */}
      <div className="glass-card rounded-2xl p-6 border border-navy-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-market-red" />
              <h2 className="text-xl font-bold text-white">
                {isBeginnerMode ? "Risk, Safety & Volatility Checker" : "Quantitative Risk & Volatility Modeling"}
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {isBeginnerMode 
                ? "Understand how risky this stock is before investing, using simple safety measures."
                : "Statistical risk estimation: Value at Risk (VaR), Benchmark Beta relative to NIFTY 50, and Drawdown profiling."
              }
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="bg-navy-800 border border-navy-700 rounded-xl px-4 py-2 text-xs font-semibold text-slate-100 outline-none"
            >
              {stocksList.map(s => (
                <option key={s.symbol} value={s.symbol}>{s.symbol}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Core Risk Metrics Grid */}
        {riskData && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-5 border-t border-navy-750">
            
            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  {isBeginnerMode ? "Price Swing / Jumpiness" : "Annualized Volatility (σ)"}
                </span>
                <div className="text-2xl font-mono font-extrabold text-white mt-1">
                  {riskData.annualized_volatility}%
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">
                {isBeginnerMode ? "Market average is ~15%" : `NIFTY: ${riskData.benchmark_volatility}%`}
              </div>
            </div>

            {/* Beta */}
            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                    {isBeginnerMode ? "Market Sensitivity (Beta)" : "Beta (vs. NIFTY 50)"}
                  </span>
                  <button onClick={() => setActiveTooltip('beta')} className="text-slate-400 hover:text-market-blue">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-2xl font-mono font-extrabold text-market-blue mt-1">
                  {riskData.beta}
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {riskData.beta > 1 
                  ? (isBeginnerMode ? "Jumps more than the market" : "High Volatility vs. Market")
                  : (isBeginnerMode ? "Steadier than the market" : "Defensive / Low Sensitivity")
                }
              </div>
            </div>

            {/* Max Drawdown */}
            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                    {isBeginnerMode ? "Worst Fall From Peak" : "Maximum Drawdown"}
                  </span>
                  <button onClick={() => setActiveTooltip('drawdown')} className="text-slate-400 hover:text-market-blue">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-2xl font-mono font-extrabold text-market-red mt-1">
                  -{riskData.max_drawdown}%
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-1 font-mono">
                {isBeginnerMode ? "Deepest historical dip" : "Peak-to-Trough Decline"}
              </div>
            </div>

            {/* Sharpe Ratio */}
            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  {isBeginnerMode ? "Reward-to-Risk Score" : "Sharpe Ratio"}
                </span>
                <div className="text-2xl font-mono font-extrabold text-purple-300 mt-1">
                  {riskData.sharpe_ratio}
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {isBeginnerMode ? "Above 1.0 is considered good" : "Benchmark: 6.50% (RBI Repo)"}
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Value at Risk (VaR) Comparative Cards */}
      {riskData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="glass-card rounded-2xl p-5 border border-navy-700">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                {isBeginnerMode ? "Normal Bad Day Loss Limit" : "1-Day 95% Parametric VaR"}
              </span>
              <button onClick={() => setActiveTooltip('var')} className="text-slate-400 hover:text-market-blue">
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-2xl font-mono font-extrabold text-white mt-1">
              -{riskData.var_95_parametric}%
            </div>
            <p className="text-[11px] text-slate-300 mt-1">
              {isBeginnerMode 
                ? `On 19 out of 20 normal trading days, your daily drop won't exceed ${riskData.var_95_parametric}%.`
                : `95% confidence that maximum daily loss will not exceed ${riskData.var_95_parametric}%.`
              }
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5 border border-navy-700">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                {isBeginnerMode ? "Real Historical 95% Drop" : "1-Day 95% Historical VaR"}
              </span>
              <button onClick={() => setActiveTooltip('var')} className="text-slate-400 hover:text-market-blue">
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-2xl font-mono font-extrabold text-white mt-1">
              -{riskData.var_95_historical}%
            </div>
            <p className="text-[11px] text-slate-300 mt-1">
              {isBeginnerMode
                ? `Based on actual price drops recorded over the last 250 days on NSE.`
                : `Empirical 5th percentile of actual trading session returns over past 252 days.`
              }
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5 border border-navy-700">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
                {isBeginnerMode ? "Worst Panic Scenario (99%)" : "1-Day 99% Parametric VaR"}
              </span>
              <button onClick={() => setActiveTooltip('var')} className="text-slate-400 hover:text-market-blue">
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-2xl font-mono font-extrabold text-market-red mt-1">
              -{riskData.var_99_parametric}%
            </div>
            <p className="text-[11px] text-slate-300 mt-1">
              {isBeginnerMode
                ? `Under severe market panic, the expected drop is estimated near ${riskData.var_99_parametric}%.`
                : `Extreme stress threshold at 99% statistical confidence boundary.`
              }
            </p>
          </div>

        </div>
      )}

      {/* Visualizers: Underwater Drawdown Curve & Returns Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Drawdown Curve */}
        <div className="glass-card rounded-2xl p-6 border border-navy-700">
          <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-market-red" />
            {isBeginnerMode ? "Historical Dips From Previous Highs (%)" : "Underwater Drawdown Profile (%)"}
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            {isBeginnerMode ? "Shows how deep the valleys were before the stock recovered" : "Percentage drop from previous rolling peak"}
          </p>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={drawdownData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                <YAxis domain={['auto', 0]} stroke="#64748B" fontSize={10} tickLine={false} orientation="right" tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="drawdown" name="Drawdown" stroke="#EF4444" strokeWidth={2} fillOpacity={1} fill="url(#drawdownGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Returns Distribution Histogram */}
        <div className="glass-card rounded-2xl p-6 border border-navy-700">
          <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-market-blue" />
            {isBeginnerMode ? "Daily Win / Loss Frequency" : "Daily Returns Distribution"}
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            {isBeginnerMode ? "How frequently does this stock gain or lose on any given day?" : "Empirical return frequency across 20 statistical bins"}
          </p>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={returnsData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="bin" stroke="#64748B" fontSize={8} tickLine={false} interval={2} />
                <YAxis stroke="#64748B" fontSize={10} tickLine={false} orientation="right" />
                <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="count" name="Frequency (Sessions)" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Explicit VaR Assumptions Notice */}
      <div className="bg-navy-800/40 border border-navy-700 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-market-blue shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white">Educational Risk Disclaimer: </span>
          {riskData?.var_assumptions}
        </div>
      </div>

    </div>
  );
};
