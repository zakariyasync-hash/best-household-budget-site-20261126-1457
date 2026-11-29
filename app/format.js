// Money, date and percent formatting for Home Ledger. One small job each,
// so the views stay readable and the numbers are formatted in one place.

const moneyFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function money(amount) {
  return moneyFormat.format(amount);
}

export function moneySigned(amount) {
  return (amount < 0 ? '−' : '+') + moneyFormat.format(Math.abs(amount));
}

export function percent(value, digits = 1) {
  return `${(value * 100).toFixed(digits)}%`;
}

export function wholePercent(value) {
  return `${Math.round(value * 100)}%`;
}

// "2026-11-27" -> "27 Nov 2026". Parsed by hand so no timezone shifts the day.
export function shortDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${day} ${names[month - 1]} ${year}`;
}

// "2026-11-27" -> "Fri 27 Nov". Used for bill due dates.
export function weekdayDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const date = new Date(Date.UTC(year, month - 1, day));
  return `${days[date.getUTCDay()]} ${day} Nov ${year}`;
}

// Whole months from the demo "today" (29 Nov 2026) to a target date,
// at least 1, so "monthly needed" never divides by zero.
export function monthsUntil(isoDate) {
  const [year, month] = isoDate.split('-').map(Number);
  const target = year * 12 + (month - 1);
  const now = 2026 * 12 + (11 - 1);
  return Math.max(1, target - now + 1);
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}
