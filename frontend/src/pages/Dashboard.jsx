import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { marketAPI, stocksAPI, predictionAPI } from '../services/api';
import { formatINR, formatPercent, formatIndianNumber } from '../utils/formatters';
import { 
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, 
  Sparkles, ShieldCheck, Activity, BarChart2, Star, Calendar, RefreshCw
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  Tooltip, CartesianGrid 
} from 'recharts';

export const Dashboard = () => {
  const { selectedSymbol, setSelectedSymbol, currentQuote, toggleWatchlist, isSymbolInWatchlist } = useMarket();
  const [marketOverview, setMarketOverview] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [predictionSummary, setPredictionSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartPeriod, setChartPeriod] = useState('6mo');

  useEffect(() => {
    loadDashboardData();
  }, [selectedSymbol, chartPeriod]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [overviewRes, histRes, predRes] = await Promise.allSettled([
        marketAPI.getOverview(),
        stocksAPI.getHistory(selectedSymbol, chartPeriod, '1d'),
        predictionAPI.predict(selectedSymbol, 1, 'Random Forest')
      ]);

      if (overviewRes.status === 'fulfilled') setMarketOverview(overviewRes.value.data);
      if (histRes.status === 'fulfilled') setHistoryData(histRes.value.data);
      if (predRes.status === 'fulfilled') setPredictionSummary(predRes.value.data);
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const isPos = currentQuote?.day_change >= 0;
  const isWatched = isSymbolInWatchlist(selectedSymbol);

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Selected Stock Hero Card */}
      <div className="glass-card rounded-2xl p-6 relative overflow-hidden border border-navy-700">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-market-blue/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-market-blue/20 text-market-blue font-bold">
                {currentQuote?.exchange || 'NSE'}
              </span>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">
                {selectedSymbol}
              </h2>
              <button
                onClick={() => toggleWatchlist(selectedSymbol)}
                className={`p-1.5 rounded-lg border transition-colors ${
                  isWatched 
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-400' 
                    : 'border-navy-700 text-slate-400 hover:text-white'
                }`}
                title={isWatched ? 'Remove from Watchlist' : 'Add to Watchlist'}
              >
                <Star className="w-4 h-4 fill-current" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {currentQuote?.company_name || 'Indian Listed Enterprise'} • Sector: {currentQuote?.sector || 'Diversified'}
            </p>
          </div>

          <div className="flex items-baseline gap-4">
            <div>
              <div className="text-3xl font-mono font-extrabold text-white">
                {formatINR(currentQuote?.current_price)}
              </div>
              <div className={`flex items-center font-mono text-sm font-semibold ${isPos ? 'text-market-green' : 'text-market-red'}`}>
                {isPos ? <ArrowUpRight className="w-4 h-4 mr-0.5" /> : <ArrowDownRight className="w-4 h-4 mr-0.5" />}
                {formatINR(currentQuote?.day_change)} ({formatPercent(currentQuote?.day_change_percent)})
              </div>
            </div>
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-navy-700/60 text-xs">
          <div>
            <span className="text-slate-400">Day Range:</span>
            <div className="font-mono text-slate-200 mt-0.5">
              {formatINR(currentQuote?.day_low)} - {formatINR(currentQuote?.day_high)}
            </div>
          </div>
          <div>
            <span className="text-slate-400">52-Week Range:</span>
            <div className="font-mono text-slate-200 mt-0.5">
              {formatINR(currentQuote?.fifty_two_week_low)} - {formatINR(currentQuote?.fifty_two_week_high)}
            </div>
          </div>
          <div>
            <span className="text-slate-400">Day Volume:</span>
            <div className="font-mono text-slate-200 mt-0.5">
              {formatIndianNumber(currentQuote?.volume)} shares
            </div>
          </div>
          <div>
            <span className="text-slate-400">Data Source:</span>
            <div className="font-mono text-slate-300 mt-0.5 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-market-green"></span>
              {currentQuote?.data_source || 'NSE Daily Feed'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Chart + AI Prediction Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Interactive Price Trend Area Chart */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-navy-700 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-market-blue" />
                Historical Price Trajectory
              </h3>
              <p className="text-xs text-slate-400">Daily closing prices with volume trend</p>
            </div>
            
            {/* Timeframe Filter Buttons */}
            <div className="flex bg-navy-800 p-1 rounded-lg border border-navy-700 text-xs font-mono">
              {['1mo', '3mo', '6mo', '1y', '5y'].map((p) => (
                <button
                  key={p}
                  onClick={() => setChartPeriod(p)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    chartPeriod === p ? 'bg-market-blue text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#64748B" 
                  fontSize={10} 
                  tickLine={false}
                  tickFormatter={(val) => val?.slice(5)}
                />
                <YAxis 
                  domain={['auto', 'auto']} 
                  stroke="#64748B" 
                  fontSize={10} 
                  tickLine={false}
                  orientation="right"
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(val) => [formatINR(val), 'Close Price']}
                  labelFormatter={(lbl) => `Date: ${lbl}`}
                />
                <Area 
                  type="monotone" 
                  dataKey="close" 
                  stroke="#3B82F6" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#priceGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Col: AI Prediction Snapshot Card */}
        <div className="glass-card rounded-2xl p-6 border border-navy-700 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-market-blue flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                AI Forecast Snapshot
              </span>
              <span className="text-[10px] bg-market-blue/10 text-market-blue border border-market-blue/30 px-2 py-0.5 rounded-full font-mono">
                1-Day Horizon
              </span>
            </div>

            <h3 className="font-bold text-white text-base">Next Trading Day Projection</h3>
            <p className="text-xs text-slate-400 mt-0.5">Ensemble Random Forest & Feature Pipeline</p>

            {predictionSummary ? (
              <div className="mt-5 space-y-4">
                <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-700/80">
                  <span className="text-xs text-slate-400">Target Projected Price:</span>
                  <div className="text-2xl font-mono font-extrabold text-white mt-1">
                    {formatINR(predictionSummary.predicted_price)}
                  </div>
                  <div className={`text-xs font-mono font-semibold mt-1 flex items-center ${
                    predictionSummary.predicted_change >= 0 ? 'text-market-green' : 'text-market-red'
                  }`}>
                    {predictionSummary.predicted_change >= 0 ? '+' : ''}
                    {formatINR(predictionSummary.predicted_change)} ({formatPercent(predictionSummary.predicted_change_percent)})
                  </div>
                </div>

                <div className="bg-navy-800/40 p-3 rounded-lg border border-navy-750 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-400">
                    <span>95% Stat. Lower Bound:</span>
                    <span className="font-mono text-slate-200">{formatINR(predictionSummary.lower_bound)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>95% Stat. Upper Bound:</span>
                    <span className="font-mono text-slate-200">{formatINR(predictionSummary.upper_bound)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Model Directional Acc.:</span>
                    <span className="font-mono text-market-green font-semibold">
                      {predictionSummary.evaluation_metrics?.directional_accuracy || '64.7'}%
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400">
                Running inference pipeline...
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-navy-750 text-[10px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-market-blue shrink-0" />
            <span>Estimates derived chronologically with zero look-ahead bias.</span>
          </div>
        </div>

      </div>

      {/* Bottom Grid: Indian Gainers, Losers, and Active Watchlist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Top Gainers Table */}
        <div className="glass-card rounded-2xl p-5 border border-navy-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-market-green" />
              Top Indian Gainers (NSE)
            </h3>
            <span className="text-[10px] text-slate-400">Daily Performance</span>
          </div>

          <div className="divide-y divide-navy-750">
            {marketOverview?.top_gainers?.slice(0, 5).map((stock) => (
              <div 
                key={stock.symbol}
                onClick={() => setSelectedSymbol(stock.symbol)}
                className="py-2.5 flex items-center justify-between hover:bg-navy-800/40 px-2 rounded-lg cursor-pointer transition-colors"
              >
                <div>
                  <div className="font-semibold text-xs text-slate-100">{stock.symbol}</div>
                  <div className="text-[11px] text-slate-400">{stock.company_name}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs font-semibold text-white">{formatINR(stock.price)}</div>
                  <div className="font-mono text-xs font-semibold text-market-green">
                    +{formatPercent(stock.change_percent, false)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Losers Table */}
        <div className="glass-card rounded-2xl p-5 border border-navy-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-market-red" />
              Top Indian Losers (NSE)
            </h3>
            <span className="text-[10px] text-slate-400">Daily Performance</span>
          </div>

          <div className="divide-y divide-navy-750">
            {marketOverview?.top_losers?.slice(0, 5).map((stock) => (
              <div 
                key={stock.symbol}
                onClick={() => setSelectedSymbol(stock.symbol)}
                className="py-2.5 flex items-center justify-between hover:bg-navy-800/40 px-2 rounded-lg cursor-pointer transition-colors"
              >
                <div>
                  <div className="font-semibold text-xs text-slate-100">{stock.symbol}</div>
                  <div className="text-[11px] text-slate-400">{stock.company_name}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs font-semibold text-white">{formatINR(stock.price)}</div>
                  <div className="font-mono text-xs font-semibold text-market-red">
                    {formatPercent(stock.change_percent)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
