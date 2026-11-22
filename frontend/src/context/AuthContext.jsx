import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('stocksense_user');
    return saved ? JSON.parse(saved) : {
      id: 1,
      email: 'demo@stocksense.ai',
      full_name: 'Aditi Rathi (Demo Student)',
      is_admin: true
    };
  });
  const [token, setToken] = useState(() => localStorage.getItem('stocksense_token'));
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await authAPI.login(email, password);
      setToken(res.data.access_token);
      setUser(res.data.user);
      localStorage.setItem('stocksense_token', res.data.access_token);
      localStorage.setItem('stocksense_user', JSON.stringify(res.data.user));
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        message: err.response?.data?.detail || 'Invalid email or password' 
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (fullName, email, password) => {
    setLoading(true);
    try {
      const res = await authAPI.register(fullName, email, password);
      setToken(res.data.access_token);
      setUser(res.data.user);
      localStorage.setItem('stocksense_token', res.data.access_token);
      localStorage.setItem('stocksense_user', JSON.stringify(res.data.user));
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        message: err.response?.data?.detail || 'Registration failed' 
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('stocksense_token');
    localStorage.removeItem('stocksense_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
