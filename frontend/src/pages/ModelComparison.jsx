import React, { useState, useEffect } from 'react';
import { useMarket } from '../context/MarketContext';
import { modelsAPI } from '../services/api';
import { formatINR, formatPercent } from '../utils/formatters';
import { 
  GitCompare, Trophy, Award, BarChart2, ShieldCheck, 
  HelpCircle, ArrowDown, ArrowUp
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  Tooltip, CartesianGrid, Legend 
} from 'recharts';

export const ModelComparison = () => {
  const { selectedSymbol, setSelectedSymbol, stocksList } = useMarket();
  const [horizon, setHorizon] = useState(1);
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComparison();
  }, [selectedSymbol, horizon]);

  const fetchComparison = async () => {
    setLoading(true);
    try {
      const res = await modelsAPI.getComparison(selectedSymbol, horizon);
      setComparisonData(res.data);
    } catch (err) {
      console.error("Model comparison fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const chartData = comparisonData?.models?.map(m => ({
    name: m.model_name.replace(' Neural Network', '').replace(' Regressor', ''),
    rmse: m.rmse,
    mae: m.mae,
    directional_accuracy: m.directional_accuracy
  })) || [];

  return (
    <div className="space-y-6">
      
      {/* Header & Controls */}
      <div className="glass-card rounded-2xl p-6 border border-navy-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-market-blue" />
              <h2 className="text-xl font-bold text-white">Algorithm Benchmark & Comparison Matrix</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Evaluating classical Machine Learning & Deep Learning sequence models against Naive Persistence Baseline.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Horizon Selector */}
            <div className="flex bg-navy-800 p-1 rounded-xl border border-navy-700 text-xs font-mono">
              {[1, 5, 20].map((h) => (
                <button
                  key={h}
                  onClick={() => setHorizon(h)}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    horizon === h ? 'bg-market-blue text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {h}D Ahead
                </button>
              ))}
            </div>

            {/* Instrument Selector */}
            <select
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className="bg-navy-800 border border-navy-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-100 outline-none"
            >
              {stocksList.map(s => (
                <option key={s.symbol} value={s.symbol}>{s.symbol}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Top Winners Banner */}
        {comparisonData && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-5 border-t border-navy-750">
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-emerald-500/20 text-market-green">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Lowest Error (Lowest RMSE)</span>
                <div className="text-sm font-bold text-emerald-300 font-mono">
                  {comparisonData.best_model_by_rmse}
                </div>
              </div>
            </div>

            <div className="bg-market-blue/10 border border-market-blue/30 rounded-xl p-4 flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-market-blue/20 text-market-blue">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Highest Directional Accuracy</span>
                <div className="text-sm font-bold text-blue-300 font-mono">
                  {comparisonData.best_model_by_accuracy}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Comparison Visualizer Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Error Metrics Comparison (MAE & RMSE) */}
        <div className="glass-card rounded-2xl p-6 border border-navy-700">
          <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-market-blue" />
            Error Metrics Comparison (₹ Lower is Better)
          </h3>
          <p className="text-xs text-slate-400 mb-4">Mean Absolute Error (MAE) and Root Mean Squared Error (RMSE)</p>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={10} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="mae" name="MAE (₹)" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="rmse" name="RMSE (₹)" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Directional Accuracy Comparison */}
        <div className="glass-card rounded-2xl p-6 border border-navy-700">
          <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-market-green" />
            Directional Accuracy (% Higher is Better)
          </h3>
          <p className="text-xs text-slate-400 mb-4">Percentage of correct upward/downward movement predictions</p>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={10} tickLine={false} />
                <YAxis domain={[40, 80]} stroke="#64748B" fontSize={10} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ backgroundColor: '#0B111E', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="directional_accuracy" name="Directional Accuracy %" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Comprehensive Tabular Comparison Matrix */}
      <div className="glass-card rounded-2xl p-6 border border-navy-700">
        <h3 className="text-sm font-bold text-white mb-4">Detailed Experimental Metrics Table</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-navy-800 text-slate-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="p-3 rounded-l-lg">Algorithm</th>
                <th className="p-3">Horizon</th>
                <th className="p-3">MAE (₹)</th>
                <th className="p-3">RMSE (₹)</th>
                <th className="p-3">R² Score</th>
                <th className="p-3">Directional Acc.</th>
                <th className="p-3">Test Period</th>
                <th className="p-3 rounded-r-lg">Sample Size</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-750 font-mono">
              {comparisonData?.models?.map((row) => {
                const isBase = row.model_name === 'Naive Baseline';
                return (
                  <tr key={row.model_name} className={isBase ? 'bg-navy-800/40 text-slate-400' : 'hover:bg-navy-800/20 text-slate-200'}>
                    <td className="p-3 font-semibold text-slate-100 flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${isBase ? 'bg-slate-500' : 'bg-market-blue'}`}></span>
                      {row.model_name}
                    </td>
                    <td className="p-3">{row.horizon_days} Day(s)</td>
                    <td className="p-3 font-bold text-white">₹{row.mae.toFixed(2)}</td>
                    <td className="p-3 font-bold text-purple-300">₹{row.rmse.toFixed(2)}</td>
                    <td className="p-3">{row.r2_score.toFixed(3)}</td>
                    <td className="p-3 font-bold text-market-green">{row.directional_accuracy.toFixed(1)}%</td>
                    <td className="p-3 text-slate-400 text-[11px]">{row.test_period_start} to {row.test_period_end}</td>
                    <td className="p-3 text-slate-400">{row.sample_size} sessions</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
