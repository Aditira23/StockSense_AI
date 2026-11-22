import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { useUI } from '../context/UIContext';
import { technicalAPI } from '../services/api';
import { formatINR } from '../utils/formatters';
import { 
  LineChart as LineChartIcon, Activity, AlertCircle, 
  HelpCircle, Eye, Info, Sparkles
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend, ReferenceLine 
} from 'recharts';

export const TechnicalAnalysis = () => {
  const { selectedSymbol, setSelectedSymbol, stocksList } = useMarket();
  const { isBeginnerMode, setActiveTooltip } = useUI();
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
              <h2 className="text-xl font-bold text-white">
                {isBeginnerMode ? "Visual Indicator Speedometers & Trends" : "Quantitative Technical Indicators"}
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {isBeginnerMode 
                ? "Simple mathematical tools traders use to see if a stock is moving too fast or slowing down."
                : "Mathematical momentum, trend, and volatility oscillators for Indian market securities."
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

        {/* Indicator Summary Cards */}
        {data && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-5 border-t border-navy-750">
            
            {/* RSI */}
            <div className="bg-navy-800/60 p-3.5 rounded-xl border border-navy-750 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                    {isBeginnerMode ? "Price Speedometer (RSI)" : "RSI (14-Period)"}
                  </span>
                  <button 
                    onClick={() => setActiveTooltip('rsi')}
                    className="text-slate-400 hover:text-market-blue"
                    title="What does this mean?"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-lg font-mono font-extrabold text-white mt-0.5">
                  {data.rsi_14} / 100
                </div>
              </div>
              <div className="text-[11px] text-market-blue font-medium mt-1 truncate">
                {data.rsi_condition}
              </div>
            </div>

            {/* MACD */}
            <div className="bg-navy-800/60 p-3.5 rounded-xl border border-navy-750 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                    {isBeginnerMode ? "Gas Pedal / Brake (MACD)" : "MACD Trend"}
                  </span>
                  <button 
                    onClick={() => setActiveTooltip('macd')}
                    className="text-slate-400 hover:text-market-blue"
                    title="What does this mean?"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-lg font-mono font-extrabold text-market-green mt-0.5">
                  {data.macd_trend.split(' ')[0]}
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-1 truncate">
                {isBeginnerMode ? "Buyers pushing price forward" : "Histogram Momentum"}
              </div>
            </div>

            {/* Moving Averages */}
            <div className="bg-navy-800/60 p-3.5 rounded-xl border border-navy-750 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  {isBeginnerMode ? "50-Day Price Average" : "50-Day Moving Avg"}
                </span>
                <div className="text-lg font-mono font-extrabold text-purple-300 mt-0.5">
                  {data.ma_trend.includes('Above') ? 'Above Average' : 'Below Average'}
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-1 truncate">
                {data.ma_trend}
              </div>
            </div>

            {/* Volatility */}
            <div className="bg-navy-800/60 p-3.5 rounded-xl border border-navy-750 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  {isBeginnerMode ? "Price Jumpiness / Swing" : "20D Volatility"}
                </span>
                <div className="text-lg font-mono font-extrabold text-amber-400 mt-0.5">
                  {data.volatility_20d}%
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-1 truncate">
                {isBeginnerMode ? "Moderate daily price fluctuation" : "Annualized standard deviation"}
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex bg-navy-800/80 p-1 rounded-xl border border-navy-700 w-full overflow-x-auto text-xs font-medium">
        {[
          { id: 'price_ma', label: 'Price vs Moving Averages' },
          { id: 'rsi', label: 'RSI Speedometer' },
          { id: 'macd', label: 'MACD Momentum' },
          { id: 'bollinger', label: 'Bollinger Guardrails' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg shrink-0 transition-colors ${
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
      <div className="glass-card rounded-2xl p-4 sm:p-6 border border-navy-700">
        
        {/* Tab 1: Moving Averages */}
        {activeTab === 'price_ma' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Price vs. 20, 50, and 200-Day Moving Averages</h3>
                <p className="text-xs text-slate-400">
                  {isBeginnerMode 
                    ? "When the white line (current price) is above the colored lines (historical averages), the stock is in a healthy uptrend."
                    : "Identifies long-term trend direction and potential crossover support levels."
                  }
                </p>
              </div>
            </div>
            <div className="h-72 sm:h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis domain={['auto', 'auto']} stroke="#64748B" fontSize={10} tickLine={false} orientation="right" tickFormatter={(v) => `₹${v}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line type="monotone" dataKey="price" name="Close Price" stroke="#F8FAFC" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="sma_20" name="20-Day Average" stroke="#3B82F6" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="sma_50" name="50-Day Average" stroke="#8B5CF6" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="sma_200" name="200-Day Average" stroke="#F59E0B" strokeWidth={1.5} dot={false} />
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
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <span>Relative Strength Index (RSI Speedometer)</span>
                  <button onClick={() => setActiveTooltip('rsi')} className="text-market-blue hover:underline text-xs flex items-center gap-1 font-normal">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>What does this mean?</span>
                  </button>
                </h3>
                <p className="text-xs text-slate-400">
                  Above 70 = Car speeding too fast (Overbought). Below 30 = Car stopped/exhausted (Oversold).
                </p>
              </div>
            </div>
            <div className="h-72 sm:h-80 w-full">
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
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <span>MACD Momentum Accelerator</span>
                  <button onClick={() => setActiveTooltip('macd')} className="text-market-blue hover:underline text-xs flex items-center gap-1 font-normal">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>What does this mean?</span>
                  </button>
                </h3>
                <p className="text-xs text-slate-400">
                  Green bars mean acceleration is positive; red bars mean momentum is slowing down.
                </p>
              </div>
            </div>
            <div className="h-72 sm:h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={10} tickLine={false} orientation="right" />
                  <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                  <ReferenceLine y={0} stroke="#64748B" />
                  <Bar dataKey="macd_hist" name="Momentum Histogram" fill="#3B82F6" />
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
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <span>Bollinger Bands (Highway Guardrails)</span>
                  <button onClick={() => setActiveTooltip('bollinger')} className="text-market-blue hover:underline text-xs flex items-center gap-1 font-normal">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>What does this mean?</span>
                  </button>
                </h3>
                <p className="text-xs text-slate-400">
                  The red line is the upper guardrail; green line is the lower guardrail. Price stays inside ~90% of the time.
                </p>
              </div>
            </div>
            <div className="h-72 sm:h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis domain={['auto', 'auto']} stroke="#64748B" fontSize={10} tickLine={false} orientation="right" tickFormatter={(v) => `₹${v}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line type="monotone" dataKey="bb_upper" name="Upper Guardrail (+2σ)" stroke="#EF4444" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                  <Line type="monotone" dataKey="bb_middle" name="Average Line (SMA 20)" stroke="#3B82F6" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="bb_lower" name="Lower Guardrail (-2σ)" stroke="#10B981" strokeWidth={1} strokeDasharray="3 3" dot={false} />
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
          <span className="font-bold text-white">Educational Disclaimer: </span>
          Technical analysis indicators depict mathematical transformations of historical price and volume data.
          They are descriptive signals and do NOT constitute guaranteed buy or sell signals or personalized investment advice.
        </div>
      </div>

    </div>
  );
};
