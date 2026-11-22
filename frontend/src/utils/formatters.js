/**
 * Financial Formatting Utilities for Indian Stock Market
 */

export const formatINR = (value, showSymbol = true) => {
  if (value === null || value === undefined || isNaN(value)) return '₹0.00';
  const num = Number(value);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2
  }).format(num);
  return showSymbol ? `₹${formatted}` : formatted;
};

export const formatPercent = (value, includeSign = true) => {
  if (value === null || value === undefined || isNaN(value)) return '0.00%';
  const num = Number(value);
  const sign = includeSign && num > 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
};

export const formatIndianNumber = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '0';
  const abs = Math.abs(Number(num));
  if (abs >= 10000000) {
    return `${(num / 10000000).toFixed(2)} Cr`;
  } else if (abs >= 100000) {
    return `${(num / 100000).toFixed(2)} L`;
  } else if (abs >= 1000) {
    return `${(num / 1000).toFixed(1)} K`;
  }
  return num.toLocaleString('en-IN');
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};
