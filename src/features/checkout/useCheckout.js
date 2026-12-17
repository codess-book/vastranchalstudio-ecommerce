import { useEffect } from 'react';
import { useAuth } from '@/features/auth/session';
import { useAppliedCoupon } from '@/features/cart/coupons';
import { priceCart } from '@/features/cart/pricing';
import { lineId, useCart } from '@/features/cart/useCart';
import { quoteSummary, useQuote } from './checkoutApi';

/**
 * The bag as the bag and checkout pages show it. Signed in, the server's
 * quote decides every amount and says which lines can't be ordered (and why
 * a coupon or Cash on Delivery can't be used); the prices saved with each
 * line are kept in step with it. A guest sees the saved prices.
 *
 *   ready   the quote is for the bag as it is now (not an older one)
 *   blocked something in the bag must be fixed before ordering
 */
export function useCheckout() {
  const cart = useCart();
  const applied = useAppliedCoupon();
  const { isLoggedIn } = useAuth();
  const query = useQuote(cart.items, applied.coupon?.code, { enabled: isLoggedIn });
  const quote = query.data ?? null;
  const { syncPrices } = cart;

  useEffect(() => {
    if (quote) syncPrices(quote.lines);
  }, [quote, syncPrices]);

  const problems = new Map(
    (quote?.lines ?? []).filter((l) => l.problem).map((l) => [lineId(l.slug, l.size, l.color), l]),
  );

  return {
    cart,
    applied,
    quote,
    summary: quote ? quoteSummary(quote) : priceCart(cart.items, applied.coupon),
    problems,
    couponProblem: quote?.couponProblem ?? null,
    cod: quote?.cod ?? null,
    online: quote?.online ?? null,
    freeShippingMin: quote?.freeShippingMin,
    ready: Boolean(quote) && !query.isPlaceholderData && !query.isFetching,
    loading: query.isPending && query.fetchStatus !== 'idle',
    error: query.error,
    refetch: query.refetch,
    blocked: Boolean(quote) && (!quote.ok || Boolean(quote.couponProblem)),
  };
}
