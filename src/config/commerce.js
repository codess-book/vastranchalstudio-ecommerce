/**
 * Store rules in one place. The cart, checkout, order pages AND the policy
 * pages all read these, so the policies always match how the store behaves.
 * (The API enforces the same values on the server.)
 */
export const FREE_SHIPPING_MIN = 999;
export const SHIPPING_FEE = 79;
/** Cash on Delivery is allowed up to this order value (a common courier limit). */
export const COD_LIMIT = 10_000;
/** Days after delivery to ask for a return or exchange. */
export const RETURN_DAYS = 7;
/** Working days to refund after the returned item passes quality check. */
export const REFUND_DAYS = '5–7';
/** Orders leave the warehouse within this many hours. */
export const DISPATCH_HOURS = 24;
export const DELIVERY_DAYS = '3–7';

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
