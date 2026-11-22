import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { useAuth } from '../context/AuthContext';
import { marketAPI } from '../services/api';
import { formatINR, formatPercent } from '../utils/formatters';
import { 
  TrendingUp, TrendingDown, Clock, Search, 
  User as UserIcon, LogOut, ChevronDown, Activity, Sparkles
} from 'lucide-react';

export const Navbar = () => {
  const { selectedSymbol, setSelectedSymbol, stocksList, currentQuote } = useMarket();
  const { user, logout } = useAuth();
  const [marketInfo, setMarketInfo] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    marketAPI.getOverview()
      .then(res => setMarketInfo(res.data))
      .catch(err => console.error("Market overview fetch error:", err));
    
    const interval = setInterval(() => {
      marketAPI.getOverview().then(res => setMarketInfo(res.data)).catch(() => {});
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const filteredStocks = stocksList.filter(s => 
    s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.company_name.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 8);

  const isMarketOpen = marketInfo?.market_status === 'OPEN';

  return (
    <header className="sticky top-0 z-40 bg-navy-900/90 backdrop-blur-md border-b border-navy-700/80 px-6 py-3">
      <div className="flex items-center justify-between gap-4">
        
        {/* Left: Search Bar */}
        <div className="relative w-72 md:w-96">
          <div className="flex items-center bg-navy-800/80 border border-navy-700 rounded-lg px-3 py-1.5 focus-within:border-market-blue focus-within:ring-1 focus-within:ring-market-blue transition-all">
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input 
              type="text"
              placeholder="Search NSE/BSE (e.g. RELIANCE, TCS, INFY)..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchDropdown(true);
              }}
              onFocus={() => setShowSearchDropdown(true)}
              className="bg-transparent text-sm w-full outline-none text-slate-100 placeholder-slate-400"
            />
          </div>

          {/* Search Dropdown */}
          {showSearchDropdown && searchQuery && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-navy-850 border border-navy-700 rounded-lg shadow-2xl py-1 z-50 max-h-80 overflow-y-auto">
              {filteredStocks.length > 0 ? (
                filteredStocks.map((stock) => (
                  <button
                    key={stock.symbol}
                    onClick={() => {
                      setSelectedSymbol(stock.symbol);
                      setSearchQuery('');
                      setShowSearchDropdown(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-navy-750 flex items-center justify-between text-sm transition-colors border-b border-navy-800/50 last:border-b-0"
                  >
                    <div>
                      <span className="font-semibold text-market-blue mr-2">{stock.symbol}</span>
                      <span className="text-slate-300 text-xs">{stock.company_name}</span>
                    </div>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-navy-700 text-slate-400 font-mono">
                      {stock.exchange}
                    </span>
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-xs text-slate-400">No matching Indian companies found</div>
              )}
            </div>
          )}
        </div>

        {/* Center: Live Indian Market Indices Ticker */}
        <div className="hidden lg:flex items-center gap-6 text-xs">
          {marketInfo?.indices?.map((idx) => {
            const isPos = idx.change >= 0;
            return (
              <div key={idx.symbol} className="flex items-center gap-2 bg-navy-800/40 px-3 py-1.5 rounded-md border border-navy-750">
                <span className="font-semibold text-slate-300">{idx.name}:</span>
                <span className="font-mono font-medium text-slate-100">{formatINR(idx.current_value, false)}</span>
                <span className={`flex items-center font-mono ${isPos ? 'text-market-green' : 'text-market-red'}`}>
                  {isPos ? <TrendingUp className="w-3 h-3 mr-0.5 inline" /> : <TrendingDown className="w-3 h-3 mr-0.5 inline" />}
                  {formatPercent(idx.change_percent)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Right: Market Status Badge & User Profile */}
        <div className="flex items-center gap-4">
          
          {/* Market Status Indicator */}
          <div className="flex items-center gap-2 bg-navy-800/70 border border-navy-700 px-3 py-1.5 rounded-lg text-xs">
            <span className={`w-2.5 h-2.5 rounded-full ${isMarketOpen ? 'bg-market-green animate-pulse' : 'bg-market-red'}`}></span>
            <div>
              <div className="font-medium text-slate-200 flex items-center gap-1">
                <span>NSE/BSE:</span>
                <span className={isMarketOpen ? 'text-market-green font-semibold' : 'text-market-red font-semibold'}>
                  {marketInfo?.market_status || 'CLOSED'}
                </span>
              </div>
              <div className="text-[10px] text-slate-400">09:15 - 15:30 IST</div>
            </div>
          </div>

          {/* User Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 bg-navy-800 border border-navy-700 hover:border-slate-500 rounded-lg px-3 py-1.5 text-xs text-slate-200 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-market-blue to-purple-600 flex items-center justify-center font-bold text-[10px] text-white">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <span className="hidden sm:inline font-medium">{user?.full_name?.split(' ')[0] || 'User'}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-navy-850 border border-navy-700 rounded-lg shadow-2xl py-2 z-50">
                <div className="px-4 py-2 border-b border-navy-750">
                  <p className="text-xs font-semibold text-slate-100">{user?.full_name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                  <span className="mt-1 inline-block text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-market-blue/20 text-market-blue">
                    Final Year IT Major Project
                  </span>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-market-red hover:bg-navy-750 flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};
