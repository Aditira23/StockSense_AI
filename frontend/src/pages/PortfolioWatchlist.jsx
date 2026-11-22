import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { portfolioAPI, watchlistAPI } from '../services/api';
import { formatINR, formatPercent, formatIndianNumber } from '../utils/formatters';
import { 
  Briefcase, Star, Plus, Trash2, ArrowUpRight, ArrowDownRight, 
  PieChart as PieIcon, CheckCircle2, TrendingUp, TrendingDown, X
} from 'lucide-react';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend 
} from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#06B6D4'];

export const PortfolioWatchlist = () => {
  const { setSelectedSymbol, stocksList, watchlist, refreshWatchlist, toggleWatchlist } = useMarket();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [formSymbol, setFormSymbol] = useState('RELIANCE.NS');
  const [formShares, setFormShares] = useState(10);
  const [formPrice, setFormPrice] = useState(2850.0);
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formNotes, setFormNotes] = useState('Core holding');

  useEffect(() => {
    loadPortfolio();
  }, []);

  const loadPortfolio = () => {
    setLoading(true);
    portfolioAPI.getPortfolio()
      .then(res => setPortfolio(res.data))
      .catch(err => console.error("Portfolio fetch error:", err))
      .finally(() => setLoading(false));
  };

  const handleAddHolding = async (e) => {
    e.preventDefault();
    try {
      await portfolioAPI.addHolding({
        symbol: formSymbol,
        shares: Number(formShares),
        buy_price: Number(formPrice),
        buy_date: formDate,
        notes: formNotes
      });
      setShowAddModal(false);
      loadPortfolio();
    } catch (err) {
      console.error("Add holding error:", err);
    }
  };

  const handleDeleteHolding = async (id) => {
    try {
      await portfolioAPI.deleteHolding(id);
      loadPortfolio();
    } catch (err) {
      console.error("Delete holding error:", err);
    }
  };

  const isPos = portfolio?.total_pnl >= 0;

  return (
    <div className="space-y-6">
      
      {/* Portfolio Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="glass-card rounded-2xl p-5 border border-navy-700">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Total Capital Invested
          </span>
          <div className="text-2xl font-mono font-extrabold text-white mt-1">
            {formatINR(portfolio?.total_invested)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono">
            {portfolio?.holdings?.length || 0} Open Positions
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-navy-700">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Current Portfolio Value
          </span>
          <div className="text-2xl font-mono font-extrabold text-white mt-1">
            {formatINR(portfolio?.current_value)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Real-time Mark-to-Market
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-navy-700 md:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Cumulative Profit & Loss (P&L)
            </span>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-market-blue hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-lg shadow-market-blue/20"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Position
            </button>
          </div>
          
          <div className="flex items-baseline gap-3 mt-1">
            <div className={`text-2xl font-mono font-extrabold ${isPos ? 'text-market-green' : 'text-market-red'}`}>
              {isPos ? '+' : ''}{formatINR(portfolio?.total_pnl)}
            </div>
            <div className={`text-sm font-mono font-bold flex items-center ${isPos ? 'text-market-green' : 'text-market-red'}`}>
              {isPos ? <ArrowUpRight className="w-4 h-4 mr-0.5" /> : <ArrowDownRight className="w-4 h-4 mr-0.5" />}
              {formatPercent(portfolio?.total_pnl_percent)}
            </div>
          </div>
        </div>

      </div>

      {/* Main Grid: Holdings Table & Sector Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Holdings Table */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-navy-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-market-blue" />
              Active Portfolio Holdings
            </h3>
            <span className="text-xs text-slate-400 font-mono">Currency: INR (₹)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-navy-800 text-slate-400 uppercase font-mono text-[10px]">
                <tr>
                  <th className="p-3 rounded-l-lg">Instrument</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Buy Price</th>
                  <th className="p-3">Current</th>
                  <th className="p-3">Invested</th>
                  <th className="p-3">Current Val</th>
                  <th className="p-3">P&L</th>
                  <th className="p-3 rounded-r-lg text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-750 font-mono">
                {portfolio?.holdings?.map((h) => {
                  const isHPos = h.pnl >= 0;
                  return (
                    <tr key={h.id} className="hover:bg-navy-800/30">
                      <td className="p-3">
                        <button
                          onClick={() => setSelectedSymbol(h.symbol)}
                          className="font-bold text-market-blue hover:underline text-left block"
                        >
                          {h.symbol}
                        </button>
                        <span className="text-[10px] text-slate-400 font-sans truncate block max-w-[120px]">
                          {h.company_name}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-slate-200">{h.shares}</td>
                      <td className="p-3 text-slate-300">{formatINR(h.buy_price)}</td>
                      <td className="p-3 text-white font-semibold">{formatINR(h.current_price)}</td>
                      <td className="p-3 text-slate-400">{formatINR(h.invested_value)}</td>
                      <td className="p-3 font-bold text-slate-100">{formatINR(h.current_value)}</td>
                      <td className={`p-3 font-bold ${isHPos ? 'text-market-green' : 'text-market-red'}`}>
                        {isHPos ? '+' : ''}{formatINR(h.pnl)} ({formatPercent(h.pnl_percent)})
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleDeleteHolding(h.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-market-red hover:bg-rose-500/10 transition-colors"
                          title="Delete holding"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Col: Sector Allocation Donut Chart */}
        <div className="glass-card rounded-2xl p-6 border border-navy-700 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-market-blue" />
              Sector Asset Allocation
            </h3>
            <p className="text-xs text-slate-400 mb-4">Portfolio diversification distribution</p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={portfolio?.allocation || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {portfolio?.allocation?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '11px' }}
                    formatter={(val) => [formatINR(val), 'Value']}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>

      {/* Watchlist Section */}
      <div className="glass-card rounded-2xl p-6 border border-navy-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-current" />
            Tracked Indian Securities (Watchlist)
          </h3>
          <span className="text-xs text-slate-400 font-mono">{watchlist.length} Stocks Tracked</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {watchlist.map((item) => {
            const isWPos = item.day_change >= 0;
            return (
              <div 
                key={item.symbol}
                className="bg-navy-800/60 border border-navy-750 hover:border-market-blue/40 rounded-xl p-3.5 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span 
                      onClick={() => setSelectedSymbol(item.symbol)}
                      className="font-bold text-xs text-market-blue cursor-pointer hover:underline"
                    >
                      {item.symbol}
                    </span>
                    <button
                      onClick={() => toggleWatchlist(item.symbol)}
                      className="text-amber-400 hover:text-slate-500"
                      title="Remove from watchlist"
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{item.company_name}</div>
                </div>

                <div className="mt-3 pt-2 border-t border-navy-700/60 flex items-baseline justify-between">
                  <div className="font-mono font-bold text-xs text-white">{formatINR(item.current_price)}</div>
                  <div className={`font-mono text-[11px] font-semibold ${isWPos ? 'text-market-green' : 'text-market-red'}`}>
                    {formatPercent(item.day_change_percent)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Holding Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-navy-700 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-white">Add Position to Portfolio</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddHolding} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 uppercase font-semibold block mb-1">Instrument</label>
                <select
                  value={formSymbol}
                  onChange={(e) => setFormSymbol(e.target.value)}
                  className="w-full bg-navy-800 border border-navy-700 rounded-lg px-3 py-2 text-slate-100 outline-none"
                >
                  {stocksList.map(s => (
                    <option key={s.symbol} value={s.symbol}>{s.symbol} - {s.company_name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 uppercase font-semibold block mb-1">Shares (Qty)</label>
                  <input
                    type="number"
                    min="1"
                    value={formShares}
                    onChange={(e) => setFormShares(e.target.value)}
                    className="w-full bg-navy-800 border border-navy-700 rounded-lg px-3 py-2 text-slate-100 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 uppercase font-semibold block mb-1">Buy Price (₹)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full bg-navy-800 border border-navy-700 rounded-lg px-3 py-2 text-slate-100 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 uppercase font-semibold block mb-1">Transaction Date</label>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full bg-navy-800 border border-navy-700 rounded-lg px-3 py-2 text-slate-100 outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 uppercase font-semibold block mb-1">Notes / Thesis</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Bluechip dividend growth"
                  className="w-full bg-navy-800 border border-navy-700 rounded-lg px-3 py-2 text-slate-100 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-navy-800 hover:bg-navy-750 text-slate-300 py-2.5 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-market-blue hover:bg-blue-600 text-white py-2.5 rounded-xl font-semibold"
                >
                  Save Position
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
