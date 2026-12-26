import { CURRENCY_MAP } from '../data/constants.js';

export function formatMoney(amount, currencyCode = 'USD', options = {}) {
  const currency = CURRENCY_MAP[currencyCode] || CURRENCY_MAP.USD;
  const value = Number(amount);
  const safe = Number.isFinite(value) ? value : 0;
  const maximumFractionDigits = options.compact ? 0 : 2;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.code,
    minimumFractionDigits: options.compact ? 0 : 2,
    maximumFractionDigits
  }).format(safe);
}

export function formatNumber(value, digits = 2) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits
  }).format(num);
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatPercent(value) {
  const num = Number(value) || 0;
  return `${num > 0 ? '+' : ''}${formatNumber(num, 1)}%`;
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function initials(name) {
  const text = (name || 'Consumer').trim();
  const parts = text.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
