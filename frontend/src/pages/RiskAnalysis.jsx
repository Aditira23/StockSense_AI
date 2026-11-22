import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { riskAPI } from '../services/api';
import { formatPercent } from '../utils/formatters';
import { 
  ShieldAlert, Activity, AlertTriangle, Info, 
  TrendingDown, TrendingUp, BarChart2
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend 
} from 'recharts';

export const RiskAnalysis = () => {
  const { selectedSymbol, setSelectedSymbol, stocksList } = useMarket();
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
              <h2 className="text-xl font-bold text-white">Quantitative Risk & Volatility Modeling</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Statistical risk estimation: Value at Risk (VaR), Benchmark Beta relative to NIFTY 50, and Drawdown profiling.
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
            
            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Annualized Volatility (σ)</span>
              <div className="text-2xl font-mono font-extrabold text-white mt-1">
                {riskData.annualized_volatility}%
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                Benchmark NIFTY: {riskData.benchmark_volatility}%
              </div>
            </div>

            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Beta (vs. NIFTY 50)</span>
              <div className="text-2xl font-mono font-extrabold text-market-blue mt-1">
                {riskData.beta}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {riskData.beta > 1 ? 'High Volatility vs. Market' : 'Defensive / Low Sensitivity'}
              </div>
            </div>

            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Maximum Drawdown</span>
              <div className="text-2xl font-mono font-extrabold text-market-red mt-1">
                -{riskData.max_drawdown}%
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                Peak-to-Trough Decline
              </div>
            </div>

            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Sharpe Ratio</span>
              <div className="text-2xl font-mono font-extrabold text-purple-300 mt-1">
                {riskData.sharpe_ratio}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Rf benchmark: 6.50% (RBI Repo)
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Value at Risk (VaR) Comparative Cards */}
      {riskData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="glass-card rounded-2xl p-5 border border-navy-700">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
              1-Day 95% Parametric VaR
            </span>
            <div className="text-2xl font-mono font-extrabold text-white mt-1">
              -{riskData.var_95_parametric}%
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              95% confidence that maximum daily loss will not exceed {riskData.var_95_parametric}%.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5 border border-navy-700">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
              1-Day 95% Historical VaR
            </span>
            <div className="text-2xl font-mono font-extrabold text-white mt-1">
              -{riskData.var_95_historical}%
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Empirical 5th percentile of actual trading session returns over past 252 days.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5 border border-navy-700">
            <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
              1-Day 99% Parametric VaR
            </span>
            <div className="text-2xl font-mono font-extrabold text-market-red mt-1">
              -{riskData.var_99_parametric}%
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Extreme stress threshold at 99% statistical confidence boundary.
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
            Underwater Drawdown Profile (%)
          </h3>
          <p className="text-xs text-slate-400 mb-4">Percentage drop from previous rolling peak</p>
          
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
            Daily Returns Distribution
          </h3>
          <p className="text-xs text-slate-400 mb-4">Empirical return frequency across 20 statistical bins</p>
          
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
          <span className="font-bold text-white">Value at Risk (VaR) Assumptions: </span>
          {riskData?.var_assumptions}
        </div>
      </div>

    </div>
  );
};
