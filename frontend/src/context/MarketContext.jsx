import React, { createContext, useContext, useState, useEffect } from 'react';
import { stocksAPI, watchlistAPI } from '../services/api';

const MarketContext = createContext();

export const MarketProvider = ({ children }) => {
  const [selectedSymbol, setSelectedSymbol] = useState('RELIANCE.NS');
  const [currentQuote, setCurrentQuote] = useState(null);
  const [stocksList, setStocksList] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loadingQuote, setLoadingQuote] = useState(false);

  // Load instruments list
  useEffect(() => {
    stocksAPI.getStocks()
      .then(res => setStocksList(res.data))
      .catch(err => console.error("Failed to load stocks:", err));

    loadWatchlist();
  }, []);

  const loadWatchlist = () => {
    watchlistAPI.getWatchlist()
      .then(res => setWatchlist(res.data))
      .catch(err => console.error("Failed to load watchlist:", err));
  };

  // Fetch quote whenever selectedSymbol changes
  useEffect(() => {
    if (!selectedSymbol) return;
    setLoadingQuote(true);
    stocksAPI.getQuote(selectedSymbol)
      .then(res => setCurrentQuote(res.data))
      .catch(err => console.error("Failed to load quote:", err))
      .finally(() => setLoadingQuote(false));
  }, [selectedSymbol]);

  const toggleWatchlist = async (symbol) => {
    try {
      await watchlistAPI.toggleWatchlist(symbol);
      loadWatchlist();
    } catch (err) {
      console.error("Watchlist toggle failed:", err);
    }
  };

  const isSymbolInWatchlist = (symbol) => {
    return watchlist.some(item => item.symbol === symbol);
  };

  return (
    <MarketContext.Provider value={{
      selectedSymbol,
      setSelectedSymbol,
      currentQuote,
      stocksList,
      watchlist,
      loadingQuote,
      toggleWatchlist,
      isSymbolInWatchlist,
      refreshWatchlist: loadWatchlist
    }}>
      {children}
    </MarketContext.Provider>
  );
};

export const useMarket = () => useContext(MarketContext);
