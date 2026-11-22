import React from 'react';
import { useUI } from '../context/UIContext';
import { X, Sparkles, BookOpen, AlertCircle } from 'lucide-react';

export const EXPLANATIONS = {
  rsi: {
    title: "Relative Strength Index (RSI)",
    simpleName: "Price Speedometer (0 to 100)",
    analogy: "Think of RSI like a car's speedometer. Above 70 means the car is speeding too fast and might slow down (Overbought). Below 30 means it has slowed down a lot and might speed back up (Oversold).",
    howToRead: [
      "Above 70: The stock has risen very fast recently. Buyers might take a breather soon.",
      "Between 30 and 70: Normal, healthy price movement.",
      "Below 30: The stock has fallen sharply. Bargain buyers might start stepping in."
    ],
    ruleOfThumb: "Do not buy just because RSI is low. Always check company earnings and market trend too!"
  },
  macd: {
    title: "MACD (Moving Average Convergence Divergence)",
    simpleName: "Momentum Gas Pedal",
    analogy: "Like watching whether an athlete is running faster (green histogram) or running out of breath (red histogram).",
    howToRead: [
      "Green Bars (Above Zero): Buyers are speeding up the price momentum.",
      "Red Bars (Below Zero): Sellers are pushing the price downward.",
      "Crossover: When the blue line crosses above the orange line, upward momentum is starting."
    ],
    ruleOfThumb: "MACD helps confirm whether a trend is actually gaining strength or just a minor blip."
  },
  bollinger: {
    title: "Bollinger Bands",
    simpleName: "Highway Guardrails",
    analogy: "Two guardrails on the sides of a road. 90% of the time, the car (stock price) drives safely between the lanes.",
    howToRead: [
      "Touching Upper Band: The price is at a short-term high. It might bounce back toward the middle.",
      "Touching Lower Band: The price is at a short-term low. It might bounce back toward the middle.",
      "Narrow Bands (Band Squeeze): Price is quiet, like a coiled spring getting ready for a big jump."
    ],
    ruleOfThumb: "When bands squeeze very tightly together, get ready for a sudden breakout move."
  },
  beta: {
    title: "Beta (β)",
    simpleName: "Market Shock Sensitivity",
    analogy: "A roller coaster car attached to the main engine (NIFTY 50).",
    howToRead: [
      "Beta = 1.0: Moves in exact lockstep with the Indian market.",
      "Beta > 1.2: Aggressive & wild. If NIFTY gains 10%, this stock might gain 15% (or fall 15% if NIFTY drops).",
      "Beta < 0.8: Defensive & steady. Doesn't jump as much during market panics."
    ],
    ruleOfThumb: "Conservative investors prefer low Beta stocks (like FMCG or IT leaders) for peaceful sleep."
  },
  var: {
    title: "Value at Risk (VaR)",
    simpleName: "Maximum Expected Bad-Day Loss",
    analogy: "A storm forecast telling you the worst-case rain you should carry an umbrella for.",
    howToRead: [
      "VaR 95% = 2.4%: On 19 out of 20 normal trading days, your loss won't be worse than 2.4%.",
      "VaR 99% = 3.8%: Under extreme panic conditions, your loss is bounded near 3.8%."
    ],
    ruleOfThumb: "Helps you decide how much capital to invest without taking unbearable risk."
  },
  drawdown: {
    title: "Maximum Drawdown",
    simpleName: "Worst Drop From The Top",
    analogy: "The deepest hole you would have had to climb out of if you bought at the absolute peak.",
    howToRead: [
      "A lower maximum drawdown (e.g. 10%) means the stock is resilient during market downturns.",
      "A high drawdown (e.g. 40%) means investors had to endure painful drops before recovering."
    ],
    ruleOfThumb: "Look for stocks with high long-term returns and modest drawdowns."
  },
  directional_acc: {
    title: "Directional Accuracy",
    simpleName: "How Often The AI Gets Up/Down Right",
    analogy: "Like a weather forecaster: Did they correctly predict whether it will rain or shine tomorrow?",
    howToRead: [
      "50%: Pure coin toss (like guessing blindly).",
      "60% - 70%: Very strong in financial markets. Even top Wall Street quantitative funds aim for 55-60% accuracy!"
    ],
    ruleOfThumb: "In stock markets, consistently being right 65% of the time is considered exceptionally good."
  }
};

export const ExplainerModal = () => {
  const { activeTooltip, setActiveTooltip } = useUI();
  if (!activeTooltip || !EXPLANATIONS[activeTooltip]) return null;

  const info = EXPLANATIONS[activeTooltip];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-card bg-navy-900 border border-navy-700 rounded-2xl p-6 w-full max-w-lg shadow-2xl relative">
        
        {/* Close Button */}
        <button
          onClick={() => setActiveTooltip(null)}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-navy-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-5 h-5 text-market-blue" />
          <h3 className="font-extrabold text-lg text-white">{info.title}</h3>
        </div>
        <p className="text-xs font-mono text-market-blue font-semibold">{info.simpleName}</p>

        {/* Analogy Box */}
        <div className="bg-navy-800/80 border border-navy-750 rounded-xl p-3.5 my-4 text-xs">
          <span className="text-market-gold font-bold flex items-center gap-1.5 mb-1">
            <Sparkles className="w-4 h-4" />
            Simple Real-Life Analogy:
          </span>
          <p className="text-slate-200 italic font-medium">"{info.analogy}"</p>
        </div>

        {/* How to Read It */}
        <div className="space-y-2 mb-4">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
            How to read this indicator:
          </span>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {info.howToRead.map((point, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-market-green font-bold shrink-0">•</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Practical Tip */}
        <div className="bg-market-blue/10 border border-market-blue/30 rounded-xl p-3 text-xs text-blue-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-market-blue shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-white">Rule of Thumb: </span>
            {info.ruleOfThumb}
          </div>
        </div>

        {/* Close Action */}
        <button
          onClick={() => setActiveTooltip(null)}
          className="w-full mt-5 bg-market-blue hover:bg-blue-600 text-white py-2.5 rounded-xl font-bold text-xs transition-colors"
        >
          Got It, Thanks!
        </button>

      </div>
    </div>
  );
};
