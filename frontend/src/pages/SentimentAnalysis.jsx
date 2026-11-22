import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { sentimentAPI } from '../services/api';
import { 
  Newspaper, TrendingUp, TrendingDown, Minus, 
  ExternalLink, Clock, ShieldCheck, CheckCircle2, MessageSquare
} from 'lucide-react';

export const SentimentAnalysis = () => {
  const { selectedSymbol, setSelectedSymbol, stocksList } = useMarket();
  const [sentimentData, setSentimentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    sentimentAPI.getSentiment(selectedSymbol)
      .then(res => setSentimentData(res.data))
      .catch(err => console.error("Sentiment fetch error:", err))
      .finally(() => setLoading(false));
  }, [selectedSymbol]);

  const score = sentimentData?.average_score || 0;
  const isBullish = score > 0.15;
  const isBearish = score < -0.15;

  return (
    <div className="space-y-6">
      
      {/* Header and Instrument Selector */}
      <div className="glass-card rounded-2xl p-6 border border-navy-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-market-blue" />
              <h2 className="text-xl font-bold text-white">Financial News Sentiment Engine</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Natural Language Processing (NLP) sentiment scoring using VADER augmented with financial lexicons.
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

        {/* Sentiment Overview Gauge Bar */}
        {sentimentData && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-5 border-t border-navy-750">
            
            {/* Overall Stance */}
            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Overall Market Sentiment</span>
              <div className={`text-lg font-bold mt-1 flex items-center gap-1.5 ${
                isBullish ? 'text-market-green' : isBearish ? 'text-market-red' : 'text-slate-200'
              }`}>
                {isBullish ? <TrendingUp className="w-5 h-5" /> : isBearish ? <TrendingDown className="w-5 h-5" /> : <Minus className="w-5 h-5" />}
                {sentimentData.overall_sentiment.split(' ')[0]}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">{sentimentData.overall_sentiment}</p>
            </div>

            {/* Average Polarity Score */}
            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Compound Polarity Score</span>
              <div className="text-2xl font-mono font-extrabold text-white mt-1">
                {score > 0 ? `+${score.toFixed(2)}` : score.toFixed(2)}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">Scale: -1.0 (Extreme Bear) to +1.0 (Extreme Bull)</p>
            </div>

            {/* Headline Breakdown Counts */}
            <div className="bg-navy-800/60 p-4 rounded-xl border border-navy-750 md:col-span-2">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Sentiment Distribution</span>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex-1 bg-emerald-500/15 border border-emerald-500/30 rounded-lg p-2 text-center">
                  <div className="text-sm font-bold text-market-green font-mono">{sentimentData.positive_count}</div>
                  <div className="text-[10px] text-slate-300">Bullish</div>
                </div>
                <div className="flex-1 bg-slate-500/15 border border-slate-500/30 rounded-lg p-2 text-center">
                  <div className="text-sm font-bold text-slate-300 font-mono">{sentimentData.neutral_count}</div>
                  <div className="text-[10px] text-slate-400">Neutral</div>
                </div>
                <div className="flex-1 bg-rose-500/15 border border-rose-500/30 rounded-lg p-2 text-center">
                  <div className="text-sm font-bold text-market-red font-mono">{sentimentData.negative_count}</div>
                  <div className="text-[10px] text-slate-300">Bearish</div>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Headlines List */}
      <div className="glass-card rounded-2xl p-6 border border-navy-700">
        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-market-blue" />
          Financial News Feed & Polarity Scoring
        </h3>

        <div className="space-y-3">
          {sentimentData?.articles?.map((article) => {
            const isPos = article.sentiment_label === 'POSITIVE';
            const isNeg = article.sentiment_label === 'NEGATIVE';
            return (
              <div 
                key={article.id} 
                className="bg-navy-800/40 border border-navy-750 hover:border-slate-600 rounded-xl p-4 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                      isPos ? 'bg-market-green/20 text-market-green border border-market-green/40' :
                      isNeg ? 'bg-market-red/20 text-market-red border border-market-red/40' :
                      'bg-slate-700/60 text-slate-300 border border-slate-600'
                    }`}>
                      {article.sentiment_label} ({article.sentiment_score > 0 ? `+${article.sentiment_score.toFixed(2)}` : article.sentiment_score.toFixed(2)})
                    </span>
                    <span className="text-[11px] font-semibold text-market-blue font-mono">
                      {article.source}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {article.published_at}
                  </div>
                </div>

                <h4 className="text-sm font-semibold text-slate-100 hover:text-market-blue transition-colors">
                  <a href={article.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5">
                    {article.headline}
                    <ExternalLink className="w-3 h-3 text-slate-500 shrink-0 inline" />
                  </a>
                </h4>
                <p className="text-xs text-slate-400 mt-1">{article.summary}</p>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
