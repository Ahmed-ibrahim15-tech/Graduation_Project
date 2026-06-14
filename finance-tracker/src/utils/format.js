/**
 * Formatting helpers shared across pages & components.
 */

const CURRENCY_LOCALE = {
  USD: 'en-US',
  EGP: 'ar-EG',
};

/**
 * Format a numeric amount as currency.
 * Falls back gracefully if Intl doesn't support the currency/locale combo.
 */
export function formatCurrency(amount, currency = 'EGP') {
  const value = Number(amount) || 0;
  try {
    return new Intl.NumberFormat(CURRENCY_LOCALE[currency] || 'en-US', {
      style: 'currency',
      currency: currency || 'EGP',
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

/**
 * Format a number with thousands separators (no currency symbol).
 */
export function formatNumber(value) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(value) || 0);
}

/**
 * Format a date string/Date into a short, human readable date.
 */
export function formatDate(date, options = {}) {
  if (!date) return '—';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(d);
}

/**
 * Format a date into the yyyy-MM-dd shape used by <input type="date" />.
 */
export function toInputDate(date) {
  const d = date ? new Date(date) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

/**
 * Turn a camelCase / snake_case identifier into a Title Case label.
 */
export function toTitleCase(value = '') {
  return String(value)
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Calculate percentage progress, clamped between 0 and 100.
 */
export function calcProgress(current, target) {
  if (!target) return 0;
  const pct = (Number(current) / Number(target)) * 100;
  if (!Number.isFinite(pct)) return 0;
  return Math.min(Math.max(pct, 0), 100);
}

/**
 * Returns initials from a name, e.g. "John Doe" -> "JD".
 */
export function getInitials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
