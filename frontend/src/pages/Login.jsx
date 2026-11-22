import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, Lock, Mail, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('demo@stocksense.ai');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login(email, password);
    if (res.success) {
      navigate('/');
    } else {
      setError(res.message);
    }
  };

  const fillDemoAccount = () => {
    setEmail('demo@stocksense.ai');
    setPassword('password123');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-navy-950">
      <div className="w-full max-w-md">
        
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-market-blue to-emerald-500 flex items-center justify-center shadow-xl shadow-market-blue/20 mx-auto mb-3">
            <TrendingUp className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">StockSense AI</h1>
          <p className="text-xs text-slate-400 mt-1">
            Indian Stock Market Analysis & Decision Support System
          </p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl p-8 border border-navy-700 shadow-2xl">
          <h2 className="text-lg font-bold text-white mb-1">Sign In to Dashboard</h2>
          <p className="text-xs text-slate-400 mb-6">Enter your student credentials or use one-click demo</p>

          {error && (
            <div className="bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-xl mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-400 uppercase font-semibold block mb-1.5">Email Address</label>
              <div className="flex items-center bg-navy-800 border border-navy-700 rounded-xl px-3 py-2.5 focus-within:border-market-blue">
                <Mail className="w-4 h-4 text-slate-400 mr-2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-transparent text-sm w-full outline-none text-slate-100 placeholder-slate-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 uppercase font-semibold block mb-1.5">Password</label>
              <div className="flex items-center bg-navy-800 border border-navy-700 rounded-xl px-3 py-2.5 focus-within:border-market-blue">
                <Lock className="w-4 h-4 text-slate-400 mr-2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-transparent text-sm w-full outline-none text-slate-100 placeholder-slate-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-market-blue hover:bg-blue-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-market-blue/20"
            >
              {loading ? 'Authenticating...' : 'Access Financial Platform'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Access Button */}
          <div className="mt-5 pt-4 border-t border-navy-750">
            <button
              type="button"
              onClick={fillDemoAccount}
              className="w-full bg-navy-800 hover:bg-navy-750 border border-navy-700 text-slate-300 py-2.5 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-market-gold" />
              Pre-fill Demo Credentials (Aditi Rathi)
            </button>
          </div>

          <div className="mt-4 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-market-blue hover:underline font-semibold">
              Create an account
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
