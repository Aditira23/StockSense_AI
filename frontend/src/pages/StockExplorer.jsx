import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { stocksAPI } from '../services/api';
import { formatINR, formatPercent, formatIndianNumber } from '../utils/formatters';
import { 
  Search, Filter, ExternalLink, Calendar, 
  BarChart, ArrowUpRight, ArrowDownRight, Layers
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart as RechartsBarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';

export const StockExplorer = () => {
  const { selectedSymbol, setSelectedSymbol, stocksList, currentQuote } = useMarket();
  const [search, setSearch] = useState('');
  const [exchangeFilter, setExchangeFilter] = useState('ALL');
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [history, setHistory] = useState([]);
  const [timeframe, setTimeframe] = useState('3mo');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    stocksAPI.getHistory(selectedSymbol, timeframe, '1d')
      .then(res => setHistory(res.data))
      .catch(err => console.error("History fetch error:", err))
      .finally(() => setLoading(false));
  }, [selectedSymbol, timeframe]);

  const sectors = ['ALL', ...new Set(stocksList.map(s => s.sector).filter(Boolean))];

  const filteredStocks = stocksList.filter(s => {
    const matchSearch = s.symbol.toLowerCase().includes(search.toLowerCase()) || 
                        s.company_name.toLowerCase().includes(search.toLowerCase());
    const matchExchange = exchangeFilter === 'ALL' || s.exchange === exchangeFilter;
    const matchSector = sectorFilter === 'ALL' || s.sector === sectorFilter;
    return matchSearch && matchExchange && matchSector;
  });

  const isPos = currentQuote?.day_change >= 0;

  return (
    <div className="space-y-6">
      
      {/* Search and Filters Bar */}
      <div className="glass-card rounded-2xl p-5 border border-navy-700">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search Indian companies (NSE/BSE)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-navy-800 border border-navy-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-market-blue"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto">
            {/* Exchange Filter */}
            <div className="flex bg-navy-800 p-1 rounded-lg border border-navy-700 text-xs font-mono shrink-0">
              {['ALL', 'NSE', 'BSE'].map((ex) => (
                <button
                  key={ex}
                  onClick={() => setExchangeFilter(ex)}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    exchangeFilter === ex ? 'bg-market-blue text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {ex}
                </button>
              ))}
            </div>

            {/* Sector Filter Dropdown */}
            <select
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              className="bg-navy-800 border border-navy-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none shrink-0"
            >
              {sectors.map((sec) => (
                <option key={sec} value={sec}>{sec === 'ALL' ? 'All Sectors' : sec}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Quick Selection Tags */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-navy-750 overflow-x-auto text-xs">
          <span className="text-slate-400 shrink-0">Popular:</span>
          {['RELIANCE.NS', 'TCS.NS', 'INFY.NS', 'HDFCBANK.NS', 'TATAMOTORS.NS', 'ITC.NS', 'SBIN.NS'].map((sym) => (
            <button
              key={sym}
              onClick={() => setSelectedSymbol(sym)}
              className={`px-2.5 py-1 rounded-md text-xs font-mono shrink-0 transition-colors ${
                selectedSymbol === sym 
                  ? 'bg-market-blue/20 text-market-blue border border-market-blue/40 font-bold' 
                  : 'bg-navy-800 text-slate-300 hover:bg-navy-750'
              }`}
            >
              {sym}
            </button>
          ))}
        </div>
      </div>

      {/* Explorer Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Instruments List */}
        <div className="glass-card rounded-2xl p-4 border border-navy-700 flex flex-col h-[580px]">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-navy-750 text-xs">
            <span className="font-semibold text-slate-200">Matching Instruments</span>
            <span className="text-slate-400 font-mono">{filteredStocks.length} Found</span>
          </div>

          <div className="overflow-y-auto space-y-1.5 flex-1 pr-1">
            {filteredStocks.map((stock) => {
              const isSelected = stock.symbol === selectedSymbol;
              return (
                <button
                  key={stock.symbol}
                  onClick={() => setSelectedSymbol(stock.symbol)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                    isSelected 
                      ? 'bg-market-blue/15 border-market-blue/50 text-white' 
                      : 'bg-navy-800/40 border-navy-750 hover:bg-navy-750 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs font-mono text-market-blue">{stock.symbol}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-navy-700 font-mono text-slate-300">
                        {stock.exchange}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate max-w-[160px] mt-0.5">
                      {stock.company_name}
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-400 font-medium">
                    {stock.sector || 'General'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 2 Columns: Detailed Stock View & Volume Analysis */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Header Stats */}
          <div className="glass-card rounded-2xl p-6 border border-navy-700">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono text-market-blue font-semibold">{currentQuote?.exchange || 'NSE'}</span>
                <h3 className="text-xl font-bold text-white">{selectedSymbol}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{currentQuote?.company_name}</p>
              </div>

              <div className="text-right">
                <div className="text-2xl font-extrabold font-mono text-white">
                  {formatINR(currentQuote?.current_price)}
                </div>
                <div className={`text-xs font-mono font-semibold flex items-center justify-end ${isPos ? 'text-market-green' : 'text-market-red'}`}>
                  {isPos ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
                  {formatINR(currentQuote?.day_change)} ({formatPercent(currentQuote?.day_change_percent)})
                </div>
              </div>
            </div>

            {/* Timeframe Buttons */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-navy-750">
              <span className="text-xs text-slate-400">Daily Trading Volume Distribution:</span>
              <div className="flex bg-navy-800 p-1 rounded-lg border border-navy-700 text-xs font-mono">
                {['1mo', '3mo', '6mo', '1y'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setTimeframe(p)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      timeframe === p ? 'bg-market-blue text-white font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {p.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Volume Distribution Chart */}
            <div className="h-56 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart data={history} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#64748B" 
                    fontSize={10} 
                    tickLine={false}
                    tickFormatter={(val) => val?.slice(5)}
                  />
                  <YAxis 
                    stroke="#64748B" 
                    fontSize={10} 
                    tickLine={false}
                    orientation="right"
                    tickFormatter={(val) => formatIndianNumber(val)}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(val) => [Number(val).toLocaleString('en-IN'), 'Volume (Shares)']}
                  />
                  <Bar dataKey="volume" fill="#3B82F6" radius={[4, 4, 0, 0]} opacity={0.8} />
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Historical Data Table */}
          <div className="glass-card rounded-2xl p-5 border border-navy-700">
            <h4 className="text-xs font-semibold text-slate-200 mb-3 flex items-center justify-between">
              <span>Recent OHLCV Records (Last 5 Sessions)</span>
              <span className="text-[11px] text-slate-400 font-mono">Source: {currentQuote?.data_source}</span>
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-navy-800 text-slate-400 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-2.5 rounded-l-lg">Date</th>
                    <th className="p-2.5">Open</th>
                    <th className="p-2.5">High</th>
                    <th className="p-2.5">Low</th>
                    <th className="p-2.5">Close</th>
                    <th className="p-2.5">Change</th>
                    <th className="p-2.5 rounded-r-lg">Volume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-750 font-mono">
                  {history.slice(-5).reverse().map((row) => (
                    <tr key={row.date} className="hover:bg-navy-800/30">
                      <td className="p-2.5 text-slate-300">{row.date}</td>
                      <td className="p-2.5 text-slate-200">{formatINR(row.open)}</td>
                      <td className="p-2.5 text-slate-200">{formatINR(row.high)}</td>
                      <td className="p-2.5 text-slate-200">{formatINR(row.low)}</td>
                      <td className="p-2.5 font-bold text-white">{formatINR(row.close)}</td>
                      <td className={`p-2.5 ${row.change >= 0 ? 'text-market-green' : 'text-market-red'}`}>
                        {formatPercent(row.change_percent)}
                      </td>
                      <td className="p-2.5 text-slate-400">{formatIndianNumber(row.volume)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
