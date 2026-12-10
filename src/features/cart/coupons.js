import { useCallback, useState } from 'react';
import { createPersistentStore } from '@/lib/createPersistentStore';
import { formatPrice } from '@/utils/format';

/**
 * DEMO COUPONS until the coupons API exists (created in the admin panel).
 * The server validates the code again when the order is placed.
 */
const COUPONS = [
  {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    maxDiscount: 500,
    minOrder: 1499,
    title: '10% off your first order',
    detail: 'Up to ₹500 off on orders above ₹1,499.',
  },
  {
    code: 'FESTIVE500',
    type: 'flat',
    value: 500,
    minOrder: 4999,
    title: 'Flat ₹500 off',
    detail: 'On orders above ₹4,999.',
  },
  {
    code: 'FREESHIP',
    type: 'shipping',
    value: 0,
    minOrder: 0,
    title: 'Free shipping',
    detail: 'Free delivery on any order.',
  },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** GET /coupons/available -> coupons the shopper can see. */
export async function fetchAvailableCoupons() {
  await wait(200);
  return { data: COUPONS };
}

/** POST /cart/coupon { code, subtotal } -> { data: coupon } or 422. */
export async function validateCoupon(code, subtotal) {
  await wait(500);
  const coupon = COUPONS.find((c) => c.code === code.trim().toUpperCase());
  const fail = (message) => {
    const error = new Error(message);
    error.status = 422;
    error.isClientError = true;
    return error;
  };
  if (!coupon) throw fail('This coupon code is not valid.');
  if (subtotal < coupon.minOrder) {
    throw fail(`Add ${formatPrice(coupon.minOrder - subtotal)} more to use ${coupon.code}.`);
  }
  return { data: coupon };
}

const store = createPersistentStore('vs:coupon', null);

/** The coupon applied to the bag (kept across visits, re-checked at checkout). */
export function useAppliedCoupon() {
  const coupon = store.useValue();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  const apply = useCallback(async (code, subtotal) => {
    setPending(true);
    setError(null);
    try {
      const { data } = await validateCoupon(code, subtotal);
      store.set(data);
      return data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setPending(false);
    }
  }, []);

  const remove = useCallback(() => {
    store.set(null);
    setError(null);
  }, []);

  return { coupon, apply, remove, pending, error, clearError: () => setError(null) };
}
