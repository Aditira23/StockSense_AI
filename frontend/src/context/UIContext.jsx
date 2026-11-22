import React, { createContext, useContext, useState, useEffect } from 'react';

const UIContext = createContext();

export const UIProvider = ({ children }) => {
  const [isBeginnerMode, setIsBeginnerMode] = useState(() => {
    const saved = localStorage.getItem('stocksense_mode');
    return saved !== null ? JSON.parse(saved) : true; // Default to beginner-friendly!
  });

  const [activeTooltip, setActiveTooltip] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('stocksense_mode', JSON.stringify(isBeginnerMode));
  }, [isBeginnerMode]);

  const toggleMode = () => setIsBeginnerMode(prev => !prev);

  return (
    <UIContext.Provider value={{
      isBeginnerMode,
      toggleMode,
      activeTooltip,
      setActiveTooltip,
      isMobileMenuOpen,
      setIsMobileMenuOpen
    }}>
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => useContext(UIContext);
