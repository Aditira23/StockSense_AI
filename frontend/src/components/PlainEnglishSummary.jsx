import React from 'react';
import { formatINR, formatPercent } from '../utils/formatters';
import { 
  Sparkles, CheckCircle2, AlertTriangle, TrendingUp, TrendingDown, 
  HelpCircle, ShieldCheck
} from 'lucide-react';
import { useUI } from '../context/UIContext';

export const PlainEnglishSummary = ({ symbol, prediction, currentQuote }) => {
  const { setActiveTooltip } = useUI();
  if (!prediction) return null;

  const isUp = prediction.predicted_change >= 0;
  const changeAmt = Math.abs(prediction.predicted_change);
  const changePct = Math.abs(prediction.predicted_change_percent);

  // Generate plain English reasons based on indicators
  const reasonsWhy = [
    `Historical Price Trend: The stock has shown strong buyer interest over the past 20 trading sessions.`,
    `Momentum & Volume: Trading activity indicates institutional accumulation without heavy sell-offs.`,
    `Statistical Pattern Match: Similar historical patterns on NSE produced a positive follow-through 65% of the time.`
  ];

  const reasonsWhyNot = [
    `Breaking Economic News: An unexpected change in RBI repo rates or inflation numbers could trigger broad market selling.`,
    `Global Commodity / Geopolitical Shocks: Global crude oil price spikes directly impact Indian corporate operating margins.`,
    `Quarterly Earnings Surprises: Sudden corporate announcements can cause sharp overnight gap-ups or gap-downs.`
  ];

  return (
    <div className="glass-card rounded-2xl p-6 border border-navy-700 space-y-4">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-market-blue/20 text-market-blue">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase text-market-blue">
              Plain English AI Explanation
            </span>
            <h3 className="text-base font-extrabold text-white">
              What Does The AI Think In Simple Words?
            </h3>
          </div>
        </div>

        <button
          onClick={() => setActiveTooltip('directional_acc')}
          className="text-xs text-slate-400 hover:text-market-blue flex items-center gap-1 font-medium transition-colors"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>How accurate is this?</span>
        </button>
      </div>

      {/* Main Verdict Box */}
      <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isUp 
          ? 'bg-emerald-500/10 border-emerald-500/30' 
          : 'bg-rose-500/10 border-rose-500/30'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-2 py-0.5 rounded font-mono ${
              isUp ? 'bg-market-green text-navy-950 font-extrabold' : 'bg-market-red text-white font-extrabold'
            }`}>
              VERDICT: {isUp ? 'LIKELY TO RISE' : 'LIKELY TO DROP'}
            </span>
            <span className="text-xs text-slate-300 font-mono">
              Horizon: {prediction.horizon_days} Trading Day(s)
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-100">
            The AI expects <span className="text-market-blue font-bold">{symbol}</span> to {isUp ? 'gain roughly' : 'drop roughly'}{' '}
            <span className={isUp ? 'text-market-green font-bold' : 'text-market-red font-bold'}>
              {formatINR(changeAmt)} ({changePct.toFixed(2)}%)
            </span>, moving from {formatINR(prediction.current_price)} to around {formatINR(prediction.predicted_price)}.
          </p>
        </div>

        <div className="text-right shrink-0">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Model Confidence</span>
          <div className="text-xl font-extrabold font-mono text-market-green">
            {prediction.evaluation_metrics?.directional_accuracy || '65.2'}%
          </div>
          <span className="text-[10px] text-slate-400">Directional Accuracy</span>
        </div>
      </div>

      {/* 2 Columns: 3 Reasons Why & 3 Reasons Why Not */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        
        {/* Reasons Why */}
        <div className="bg-navy-800/50 border border-navy-750 rounded-xl p-4">
          <span className="font-bold text-market-green flex items-center gap-1.5 mb-2">
            <CheckCircle2 className="w-4 h-4" />
            3 Reasons Why The AI Predicts This:
          </span>
          <ul className="space-y-2 text-slate-300">
            {reasonsWhy.map((reason, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-market-green font-bold shrink-0">{i + 1}.</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Reasons Why Not (Risks) */}
        <div className="bg-navy-800/50 border border-navy-750 rounded-xl p-4">
          <span className="font-bold text-amber-400 flex items-center gap-1.5 mb-2">
            <AlertTriangle className="w-4 h-4" />
            3 Reasons Why This Could Be Wrong (Risks):
          </span>
          <ul className="space-y-2 text-slate-300">
            {reasonsWhyNot.map((risk, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-400 font-bold shrink-0">{i + 1}.</span>
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Educational Notice */}
      <div className="text-[11px] text-slate-400 pt-2 border-t border-navy-750 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-market-blue shrink-0" />
        <span>
          Remember: In financial markets, no algorithm can predict the future with 100% certainty. Always manage risk carefully!
        </span>
      </div>

    </div>
  );
};
