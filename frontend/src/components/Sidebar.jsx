import React from 'react';
import { NavLink } from 'react-router-dom';
import { useMarket } from '../context/MarketContext';
import { useUI } from '../context/UIContext';
import { formatINR, formatPercent } from '../utils/formatters';
import { 
  LayoutDashboard, Search, Cpu, GitCompare, LineChart, 
  Newspaper, ShieldAlert, Briefcase, BookOpen, TrendingUp, TrendingDown,
  Layers, X, Bookmark
} from 'lucide-react';

export const Sidebar = () => {
  const { selectedSymbol, currentQuote } = useMarket();
  const { isMobileMenuOpen, setIsMobileMenuOpen, isBeginnerMode } = useUI();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Stock Explorer', path: '/stocks', icon: Search },
    { name: 'AI Price Prediction', path: '/predictions', icon: Cpu, badge: 'AI' },
    { name: 'Model Comparison', path: '/models', icon: GitCompare, badge: '5 Models' },
    { name: 'Technical Analysis', path: '/technical', icon: LineChart },
    { name: 'Financial Sentiment', path: '/sentiment', icon: Newspaper, badge: 'NLP' },
    { name: 'Risk & Volatility', path: '/risk', icon: ShieldAlert, badge: 'VaR' },
    { name: 'Portfolio & Watchlist', path: '/portfolio', icon: Briefcase },
    { name: 'Stock Glossary', path: '/glossary', icon: Bookmark, badge: 'A-Z' },
    { name: 'Academic Viva & Docs', path: '/docs', icon: BookOpen, badge: 'Viva' },
  ];

  const isPos = currentQuote?.day_change >= 0;

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Main Sidebar */}
      <aside className={`
        fixed md:sticky top-0 h-screen z-50 md:z-auto w-64 bg-navy-900 border-r border-navy-700/80 
        flex flex-col justify-between shrink-0 overflow-y-auto transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div>
          {/* Brand Header */}
          <div className="p-4 md:p-5 border-b border-navy-700/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-market-blue to-emerald-500 flex items-center justify-center shadow-lg shadow-market-blue/20">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-base text-white tracking-tight flex items-center gap-1.5">
                  StockSense <span className="text-market-blue font-extrabold text-xs px-1 py-0.5 rounded bg-market-blue/10 border border-market-blue/30">AI</span>
                </h1>
                <p className="text-[10px] text-slate-400 font-medium">Indian Stock Analytics</p>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="md:hidden text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => `
                    flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-medium transition-all
                    ${isActive 
                      ? 'bg-market-blue text-white shadow-md shadow-market-blue/20 font-semibold' 
                      : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded font-mono bg-navy-950/60 text-slate-300">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Selected Stock Live Card */}
        <div className="p-3.5 border-t border-navy-700/80 bg-navy-850/60 m-3 rounded-xl border">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="font-semibold uppercase tracking-wider flex items-center gap-1 text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-market-blue"></span>
              {isBeginnerMode ? 'Selected Company' : 'Active Symbol'}
            </span>
            <span className="text-[10px] bg-navy-750 px-1.5 py-0.2 rounded text-slate-300 font-mono">NSE</span>
          </div>
          <div className="font-bold text-sm text-slate-100">{selectedSymbol}</div>
          
          {currentQuote && (
            <div className="flex items-baseline justify-between pt-2 border-t border-navy-700/60 mt-1">
              <div className="font-mono font-bold text-xs text-white">
                {formatINR(currentQuote.current_price)}
              </div>
              <div className={`text-[11px] font-mono font-medium flex items-center ${isPos ? 'text-market-green' : 'text-market-red'}`}>
                {isPos ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                {formatPercent(currentQuote.day_change_percent)}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
