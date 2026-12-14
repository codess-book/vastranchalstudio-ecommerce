import { currentLocale } from '@/i18n';

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** 1299 -> "₹1,299" (Indian digit grouping: 1,29,999). */
export function formatPrice(amount) {
  return inr.format(amount);
}

/** Whole-number discount, e.g. (1299, 2499) -> 48. Returns 0 when there is none. */
export function discountPercent(price, mrp) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

/** "Sat, 12 Dec" */
export function formatDay(iso) {
  return new Date(iso).toLocaleDateString(currentLocale(), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/** "12 Dec 2026" */
export function formatDate(iso) {
  return new Date(iso).toLocaleDateString(currentLocale(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** "12 Dec, 4:05 pm" */
export function formatDateTime(iso) {
  return new Date(iso).toLocaleString(currentLocale(), {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** "kuldeep singh" -> "Kuldeep Singh" (display only; we store what was typed). */
export function titleCase(text = '') {
  return text.replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const belowHundred = (n) =>
  n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`;
const belowThousand = (n) =>
  n >= 100
    ? `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${belowHundred(n % 100)}` : ''}`
    : belowHundred(n);

/** 12345 -> "Rupees Twelve Thousand Three Hundred Forty Five Only" (Indian system). */
export function amountInWords(amount) {
  let n = Math.round(amount);
  if (n === 0) return 'Rupees Zero Only';
  const parts = [];
  for (const [size, name] of [
    [10_000_000, 'Crore'],
    [100_000, 'Lakh'],
    [1000, 'Thousand'],
  ]) {
    if (n >= size) {
      parts.push(`${belowThousand(Math.floor(n / size))} ${name}`);
      n %= size;
    }
  }
  if (n) parts.push(belowThousand(n));
  return `Rupees ${parts.join(' ')} Only`;
}
