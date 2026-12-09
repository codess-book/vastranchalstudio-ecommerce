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
