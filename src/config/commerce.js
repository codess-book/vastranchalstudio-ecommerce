/**
 * Store rules in one place. The cart, checkout, order pages and policy pages
 * all read these. The values come from the admin's Settings (applied before
 * the app renders, see features/settings/storeSettings.js); the numbers
 * below are only the fallback. The API checks the same values on the server.
 */
export let FREE_SHIPPING_MIN = 999;
export let SHIPPING_FEE = 79;
/** Cash on Delivery: offered at all, and up to this order value. */
export let COD_ENABLED = true;
export let COD_LIMIT = 10_000;
/** Days after delivery to ask for a return or exchange. */
export let RETURN_DAYS = 7;
export let EXCHANGES = true;
/** Working days to refund after the returned item passes quality check. */
export let REFUND_DAYS = '5–7';
/** Orders leave the warehouse within this many hours. */
export let DISPATCH_HOURS = 24;
export let DELIVERY_DAYS = '3–7';

/** Puts the store's saved shipping and return settings in place. */
export function applyCommerceSettings({ shipping, returns }) {
  FREE_SHIPPING_MIN = shipping.freeShippingMin;
  SHIPPING_FEE = shipping.shippingFee;
  COD_ENABLED = shipping.codEnabled;
  COD_LIMIT = shipping.codLimit;
  DISPATCH_HOURS = shipping.dispatchHours;
  DELIVERY_DAYS = shipping.deliveryDays;
  RETURN_DAYS = returns.returnDays;
  EXCHANGES = returns.exchanges;
  REFUND_DAYS = returns.refundDays;
}

/**
 * GST on apparel (rates from 22 Sep 2025): 5% when the selling price of a
 * piece is up to ₹2,500, 18% above it. Prices on the site include GST.
 * Shipping charges are taxed at 18%.
 * TODO(client's CA): confirm the rates and HSN codes before launch.
 */
export const GST = { lowRate: 0.05, highRate: 0.18, threshold: 2500, shippingRate: 0.18 };

/** HSN code per category (by category label). */
export const HSN_BY_CATEGORY = {
  Sarees: '5407',
  'Kurtis & Kurta Sets': '6204',
  'Suits & Salwar': '6204',
  Lehengas: '6204',
  Dupattas: '6214',
  'Tops & Shirts': '6206',
  Dresses: '6204',
  'Co-ord Sets': '6204',
  'Jeans & Trousers': '6204',
  Skirts: '6204',
};
export const SHIPPING_SAC = '996812';
