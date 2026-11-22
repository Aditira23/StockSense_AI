import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { technicalAPI } from '../services/api';
import { formatINR } from '../utils/formatters';
import { 
  LineChart as LineChartIcon, Activity, AlertCircle, 
  HelpCircle, Eye, Info
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend, ReferenceLine 
} from 'recharts';

export const TechnicalAnalysis = () => {
  const { selectedSymbol, setSelectedSymbol, stocksList } = useMarket();
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('price_ma'); // 'price_ma', 'rsi', 'macd', 'bollinger'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    technicalAPI.getIndicators(selectedSymbol)
      .then(res => setData(res.data))
      .catch(err => console.error("Technical analysis fetch error:", err))
      .finally(() => setLoading(false));
  }, [selectedSymbol]);

  const chartData = data?.chart_data || [];

  return (
    <div className="space-y-6">
      
      {/* Top Header & Overview Bar */}
      <div className="glass-card rounded-2xl p-6 border border-navy-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <LineChartIcon className="w-5 h-5 text-market-blue" />
              <h2 className="text-xl font-bold text-white">Quantitative Technical Indicators</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Mathematical momentum, trend, and volatility oscillators for Indian market securities.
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

        {/* Indicator Summary Cards */}
        {data && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-5 border-t border-navy-750">
            <div className="bg-navy-800/60 p-3.5 rounded-xl border border-navy-750">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">RSI (14-Period)</span>
              <div className="text-lg font-mono font-extrabold text-white mt-0.5">
                {data.rsi_14}
              </div>
              <div className="text-[11px] text-market-blue font-medium mt-0.5 truncate">
                {data.rsi_condition}
              </div>
            </div>

            <div className="bg-navy-800/60 p-3.5 rounded-xl border border-navy-750">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">MACD Trend</span>
              <div className="text-lg font-mono font-extrabold text-market-green mt-0.5">
                {data.macd_trend.split(' ')[0]}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                Histogram Momentum
              </div>
            </div>

            <div className="bg-navy-800/60 p-3.5 rounded-xl border border-navy-750">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">50-Day Moving Avg</span>
              <div className="text-lg font-mono font-extrabold text-purple-300 mt-0.5">
                {data.ma_trend.includes('Above') ? 'Bullish' : 'Bearish'}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                {data.ma_trend}
              </div>
            </div>

            <div className="bg-navy-800/60 p-3.5 rounded-xl border border-navy-750">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">20D Volatility</span>
              <div className="text-lg font-mono font-extrabold text-amber-400 mt-0.5">
                {data.volatility_20d}%
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                Annualized standard deviation
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex bg-navy-800/80 p-1 rounded-xl border border-navy-700 w-full sm:w-fit text-xs font-medium">
        {[
          { id: 'price_ma', label: 'Moving Averages (SMA/EMA)' },
          { id: 'rsi', label: 'RSI Oscillator' },
          { id: 'macd', label: 'MACD & Signal' },
          { id: 'bollinger', label: 'Bollinger Bands' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === tab.id
                ? 'bg-market-blue text-white font-bold shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chart Canvas */}
      <div className="glass-card rounded-2xl p-6 border border-navy-700">
        
        {/* Tab 1: Moving Averages */}
        {activeTab === 'price_ma' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Price vs. SMA (20, 50, 200) & EMA (12, 26)</h3>
                <p className="text-xs text-slate-400">Identifies long-term trend direction and potential crossover support levels</p>
              </div>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis domain={['auto', 'auto']} stroke="#64748B" fontSize={10} tickLine={false} orientation="right" tickFormatter={(v) => `₹${v}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line type="monotone" dataKey="price" name="Close Price" stroke="#F8FAFC" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="sma_20" name="SMA 20" stroke="#3B82F6" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="sma_50" name="SMA 50" stroke="#8B5CF6" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="sma_200" name="SMA 200" stroke="#F59E0B" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="ema_12" name="EMA 12" stroke="#10B981" strokeWidth={1} strokeDasharray="2 2" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Tab 2: RSI Oscillator */}
        {activeTab === 'rsi' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Relative Strength Index (RSI 14)</h3>
                <p className="text-xs text-slate-400">Momentum oscillator bounded 0 to 100. Overbought threshold: 70, Oversold threshold: 30</p>
              </div>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={10} tickLine={false} orientation="right" />
                  <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                  <ReferenceLine y={70} stroke="#EF4444" strokeDasharray="3 3" label={{ value: 'Overbought (70)', fill: '#EF4444', fontSize: 10 }} />
                  <ReferenceLine y={30} stroke="#10B981" strokeDasharray="3 3" label={{ value: 'Oversold (30)', fill: '#10B981', fontSize: 10 }} />
                  <ReferenceLine y={50} stroke="#64748B" strokeDasharray="2 2" />
                  <Line type="monotone" dataKey="rsi" name="RSI (14)" stroke="#A855F7" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Tab 3: MACD */}
        {activeTab === 'macd' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">MACD (12, 26, 9) & Histogram</h3>
                <p className="text-xs text-slate-400">Difference between fast (12) and slow (26) EMAs, with 9-day signal line and momentum histogram</p>
              </div>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={10} tickLine={false} orientation="right" />
                  <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Bar dataKey="macd_hist" name="Histogram" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Tab 4: Bollinger Bands */}
        {activeTab === 'bollinger' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Bollinger Bands (20-Period, 2 Standard Deviations)</h3>
                <p className="text-xs text-slate-400">Dynamic volatility channels highlighting relative price extremes</p>
              </div>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis domain={['auto', 'auto']} stroke="#64748B" fontSize={10} tickLine={false} orientation="right" tickFormatter={(v) => `₹${v}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line type="monotone" dataKey="bb_upper" name="Upper Band (+2σ)" stroke="#EF4444" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                  <Line type="monotone" dataKey="bb_middle" name="Middle Band (SMA 20)" stroke="#3B82F6" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="bb_lower" name="Lower Band (-2σ)" stroke="#10B981" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                  <Line type="monotone" dataKey="price" name="Close Price" stroke="#F8FAFC" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

      </div>

      {/* Educational Disclaimer */}
      <div className="bg-navy-800/40 border border-navy-700 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-market-blue shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white">Academic & Educational Disclaimer: </span>
          Technical analysis indicators depict mathematical transformations of historical price and volume data.
          They do not constitute guaranteed buy or sell signals or personalized investment advice.
        </div>
      </div>

    </div>
  );
};
