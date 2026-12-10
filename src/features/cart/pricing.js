/**
 * Bag price summary, shared by the bag and checkout pages.
 * DISPLAY ONLY: the server recalculates every amount when the order is
 * placed, from its own prices and coupon rules.
 */

export { FREE_SHIPPING_MIN, SHIPPING_FEE } from '@/config/commerce';
import { FREE_SHIPPING_MIN, SHIPPING_FEE } from '@/config/commerce';

/** Discount a coupon gives on `subtotal` (0 when it does not apply). */
export function couponDiscount(coupon, subtotal) {
  if (!coupon || subtotal < coupon.minOrder) return 0;
  if (coupon.type === 'percent') {
    return Math.min(Math.round((subtotal * coupon.value) / 100), coupon.maxDiscount ?? Infinity);
  }
  if (coupon.type === 'flat') return Math.min(coupon.value, subtotal);
  return 0;
}

/**
 * -> { count, mrp, productDiscount, subtotal, coupon, couponDiscount, couponShortfall,
 *      shipping, freeShippingShortfall, total, savings }
 */
export function priceCart(items, coupon = null) {
  const count = items.reduce((sum, line) => sum + line.quantity, 0);
  const mrp = items.reduce((sum, line) => sum + (line.mrp || line.price) * line.quantity, 0);
  const subtotal = items.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const discount = couponDiscount(coupon, subtotal);
  const afterCoupon = subtotal - discount;

  const freeByCoupon = coupon?.type === 'shipping' && subtotal >= coupon.minOrder;
  const shipping =
    count === 0 || freeByCoupon || afterCoupon >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;

  return {
    count,
    mrp,
    productDiscount: mrp - subtotal,
    subtotal,
    coupon,
    couponDiscount: discount,
    couponShortfall: coupon && subtotal < coupon.minOrder ? coupon.minOrder - subtotal : 0,
    shipping,
    freeShippingShortfall: Math.max(0, FREE_SHIPPING_MIN - afterCoupon),
    total: afterCoupon + shipping,
    savings: mrp - subtotal + discount + (freeByCoupon ? SHIPPING_FEE : 0),
  };
}
