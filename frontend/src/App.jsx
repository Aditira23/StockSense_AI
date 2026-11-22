import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { MarketProvider } from './context/MarketContext';
import { UIProvider } from './context/UIContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ExplainerModal } from './components/ExplainerModal';

// Pages
import { Dashboard } from './pages/Dashboard';
import { StockExplorer } from './pages/StockExplorer';
import { AIPrediction } from './pages/AIPrediction';
import { ModelComparison } from './pages/ModelComparison';
import { TechnicalAnalysis } from './pages/TechnicalAnalysis';
import { SentimentAnalysis } from './pages/SentimentAnalysis';
import { RiskAnalysis } from './pages/RiskAnalysis';
import { PortfolioWatchlist } from './pages/PortfolioWatchlist';
import { Glossary } from './pages/Glossary';
import { DocsViva } from './pages/DocsViva';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

const Layout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-navy-950 text-slate-100 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-3 sm:p-5 md:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
      <ExplainerModal />
    </div>
  );
};

export const App = () => {
  return (
    <AuthProvider>
      <MarketProvider>
        <UIProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              <Route path="/" element={<Layout><Dashboard /></Layout>} />
              <Route path="/stocks" element={<Layout><StockExplorer /></Layout>} />
              <Route path="/predictions" element={<Layout><AIPrediction /></Layout>} />
              <Route path="/models" element={<Layout><ModelComparison /></Layout>} />
              <Route path="/technical" element={<Layout><TechnicalAnalysis /></Layout>} />
              <Route path="/sentiment" element={<Layout><SentimentAnalysis /></Layout>} />
              <Route path="/risk" element={<Layout><RiskAnalysis /></Layout>} />
              <Route path="/portfolio" element={<Layout><PortfolioWatchlist /></Layout>} />
              <Route path="/glossary" element={<Layout><Glossary /></Layout>} />
              <Route path="/docs" element={<Layout><DocsViva /></Layout>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </UIProvider>
      </MarketProvider>
    </AuthProvider>
  );
};

export default App;
