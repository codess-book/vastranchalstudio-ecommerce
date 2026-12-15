import { useCallback, useState } from 'react';
import { createPersistentStore } from '@/lib/createPersistentStore';
import { apiClient } from '@/services/api/apiClient';

/**
 * Coupons made in the admin. The server checks the code again when the
 * order is placed (dates, use limits, first order only).
 * Coupon: { code, type: 'percent' | 'flat' | 'shipping', value, maxDiscount,
 *           minOrder, firstOrderOnly, title, detail }
 */

/** Codes the team chose to show in the bag. */
export const fetchAvailableCoupons = () => apiClient.get('/store/coupons');

/** -> { data: coupon }, or a 422 whose code says why (shown with apiErrorText). */
export const validateCoupon = (code, subtotal) =>
  apiClient.post('/store/coupons/check', { code, subtotal });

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
      setError(err);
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
