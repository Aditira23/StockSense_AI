import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Bypass-Tunnel-Reminder': 'true',
  },
});

// Interceptor to inject JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('stocksense_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (fullName, email, password) => api.post('/auth/register', { full_name: fullName, email, password }),
  getMe: () => api.get('/auth/me'),
};

export const stocksAPI = {
  getStocks: (search, exchange) => api.get('/stocks', { params: { search, exchange } }),
  getQuote: (symbol) => api.get(`/stocks/${symbol}/quote`),
  getHistory: (symbol, period = '1y', interval = '1d') => api.get(`/stocks/${symbol}/history`, { params: { period, interval } }),
};

export const marketAPI = {
  getOverview: () => api.get('/market/overview'),
};

export const predictionAPI = {
  predict: (symbol, horizonDays = 1, modelName = 'Random Forest') => 
    api.post('/predictions/predict', { symbol, horizon_days: horizonDays, model_name: modelName }),
};

export const modelsAPI = {
  getComparison: (symbol, horizonDays = 1) => 
    api.get('/models/comparison', { params: { symbol, horizon_days: horizonDays } }),
};

export const technicalAPI = {
  getIndicators: (symbol) => api.get(`/technical/indicators/${symbol}`),
};

export const sentimentAPI = {
  getSentiment: (symbol) => api.get(`/sentiment/${symbol}`),
};

export const riskAPI = {
  getRisk: (symbol, benchmark = '^NSEI') => api.get(`/risk/${symbol}`, { params: { benchmark } }),
};

export const portfolioAPI = {
  getPortfolio: () => api.get('/portfolio'),
  addHolding: (data) => api.post('/portfolio/holdings', data),
  deleteHolding: (id) => api.delete(`/portfolio/holdings/${id}`),
};

export const watchlistAPI = {
  getWatchlist: () => api.get('/watchlist'),
  toggleWatchlist: (symbol) => api.post('/watchlist/toggle', { symbol }),
};

export default api;
