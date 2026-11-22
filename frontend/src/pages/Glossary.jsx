import React, { useState } from 'react';
import { BookOpen, Search, Sparkles, HelpCircle, CheckCircle, Info } from 'lucide-react';

export const Glossary = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const terms = [
    {
      term: "NIFTY 50",
      hindi: "निफ्टी 50",
      category: "Market Basics",
      analogy: "Like the Indian Cricket Team's top 11 players, but with 50 top companies.",
      explanation: "NIFTY 50 is the benchmark stock market index of India. It tracks the performance of the 50 largest and most actively traded companies on the National Stock Exchange (NSE), such as Reliance, TCS, Infosys, and HDFC Bank."
    },
    {
      term: "BSE SENSEX",
      hindi: "सेंसेक्स",
      category: "Market Basics",
      analogy: "The pulse or thermometer of India's oldest stock exchange.",
      explanation: "The SENSEX tracks the 30 largest, financially sound bluechip companies listed on the Bombay Stock Exchange (BSE), reflecting overall economic health."
    },
    {
      term: "Bull Market (Teji)",
      hindi: "तेज़ी",
      category: "Market Mood",
      analogy: "Like a bull thrusting its horns upward into the air.",
      explanation: "A market condition where prices are consistently rising, economic conditions are strong, and investors feel optimistic about the future."
    },
    {
      term: "Bear Market (Mandi)",
      hindi: "मंदी",
      category: "Market Mood",
      analogy: "Like a bear swiping its paws downward.",
      explanation: "A market period where stock prices fall by 20% or more from recent peaks, accompanied by widespread investor caution and selling."
    },
    {
      term: "RSI (Relative Strength Index)",
      hindi: "आरएसआई (स्पीडोमीटर)",
      category: "Technical Indicators",
      analogy: "Think of RSI like a car's speedometer from 0 to 100.",
      explanation: "RSI measures the speed and magnitude of recent price changes. If RSI is above 70, the stock is 'Overbought' (car speeding too fast, might need to brake). If below 30, it is 'Oversold' (car stopped, might get ready to accelerate)."
    },
    {
      term: "MACD",
      hindi: "एमएसीडी (मोमेंटम)",
      category: "Technical Indicators",
      analogy: "Like watching whether a runner is speeding up or running out of breath.",
      explanation: "Moving Average Convergence Divergence compares short-term and long-term price trends. When the MACD line crosses above the signal line, buyers have the upper hand."
    },
    {
      term: "Bollinger Bands",
      hindi: "बोलिंगर बैंड्स (गार्डरेल्स)",
      category: "Technical Indicators",
      analogy: "Highway guardrails on both sides of a mountain road.",
      explanation: "Two boundary lines placed around the average price. When stock prices touch the upper band, they are considered relatively expensive; when they touch the lower band, they are relatively cheap."
    },
    {
      term: "Beta (β)",
      hindi: "बीटा (सेंसिटिविटी)",
      category: "Risk & Volatility",
      analogy: "A roller coaster car attached to a train.",
      explanation: "Beta measures how wildly a stock jumps compared to the general market (NIFTY). A Beta of 1.0 moves in lockstep with the market. A Beta of 1.5 means if NIFTY jumps 10%, the stock could jump 15% (or fall 15% if NIFTY drops)."
    },
    {
      term: "Value at Risk (VaR)",
      hindi: "वैल्यू एट रिस्क (अधिकतम संभावित नुकसान)",
      category: "Risk & Volatility",
      analogy: "A weather forecast telling you the worst-case rain you should prepare for.",
      explanation: "VaR estimates the maximum amount of money you could statistically expect to lose on a normal bad day with 95% confidence."
    },
    {
      term: "Dividend",
      hindi: "लाभांश",
      category: "Investment Terms",
      analogy: "A company sharing part of its harvest with you.",
      explanation: "A portion of a company's profits that is distributed directly to shareholders in cash as a reward for owning shares."
    },
    {
      term: "P/E Ratio (Price to Earnings)",
      hindi: "पी/ई अनुपात",
      category: "Investment Terms",
      analogy: "Paying ₹20 today to buy a business that earns ₹1 in profit each year.",
      explanation: "The Price-to-Earnings ratio tells you how expensive a stock is relative to how much money the company actually makes."
    },
    {
      term: "Market Capitalization",
      hindi: "मार्केट कैप (कंपनी का कुल मूल्य)",
      category: "Market Basics",
      analogy: "The price tag to buy 100% of the entire company.",
      explanation: "Calculated by multiplying the current share price by the total number of existing shares. Large Cap companies in India have a market value over ₹20,000 Crore."
    },
    {
      term: "Stop Loss",
      hindi: "स्टॉप लॉस (सुरक्षा कवच)",
      category: "Risk & Volatility",
      analogy: "An emergency brake in a train.",
      explanation: "An automatic sell order placed with your broker to sell a stock if it falls to a certain price, protecting you from large catastrophic losses."
    },
    {
      term: "Volume",
      hindi: "ट्रेडिंग वॉल्यूम (सक्रियता)",
      category: "Market Basics",
      analogy: "How crowded the bazaar or marketplace is today.",
      explanation: "The total number of shares bought and sold during a trading session. High volume means high conviction and interest from institutional investors."
    }
  ];

  const categories = ['ALL', 'Market Basics', 'Market Mood', 'Technical Indicators', 'Risk & Volatility', 'Investment Terms'];

  const filtered = terms.filter(t => {
    const matchSearch = t.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        t.explanation.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        t.analogy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = selectedCategory === 'ALL' || t.category === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="glass-card rounded-2xl p-6 border border-navy-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-market-blue" />
              <h2 className="text-xl font-bold text-white">Stock Market Beginner's Glossary</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Every financial term explained in simple English with real-life analogies. Zero prior knowledge needed!
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search terms (e.g. RSI, Beta, NIFTY)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-navy-800 border border-navy-700 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-400 outline-none focus:border-market-blue"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 mt-5 pt-4 border-t border-navy-750 overflow-x-auto text-xs">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors ${
                selectedCategory === c
                  ? 'bg-market-blue text-white font-bold'
                  : 'bg-navy-800 text-slate-400 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <div 
            key={item.term}
            className="glass-card rounded-2xl p-5 border border-navy-700 flex flex-col justify-between hover:border-market-blue/40 transition-all"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="font-bold text-base text-white">{item.term}</h3>
                  <span className="text-[11px] text-slate-400 font-hindi font-medium">{item.hindi}</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-navy-800 text-market-blue border border-navy-750">
                  {item.category}
                </span>
              </div>

              {/* Real-Life Analogy Box */}
              <div className="bg-navy-800/70 border border-navy-750 rounded-xl p-3 my-3 text-xs">
                <span className="text-market-gold font-bold flex items-center gap-1 mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Real-Life Analogy:
                </span>
                <p className="text-slate-200 italic">"{item.analogy}"</p>
              </div>

              {/* Plain English Explanation */}
              <p className="text-xs text-slate-300 leading-relaxed">
                {item.explanation}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <div className="bg-navy-800/40 border border-navy-700 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="w-4 h-4 text-market-blue shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white">Educational Disclaimer: </span>
          All definitions and analogies in this glossary are designed strictly for academic study and conceptual understanding.
          They do not constitute professional financial or investment advice.
        </div>
      </div>

    </div>
  );
};
