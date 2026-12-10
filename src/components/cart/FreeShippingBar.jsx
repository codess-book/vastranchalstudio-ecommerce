import { PartyPopper, Truck } from 'lucide-react';
import { FREE_SHIPPING_MIN } from '@/features/cart/pricing';
import { formatPrice } from '@/utils/format';

/** "Add ₹X more for free delivery" with a progress line. */
export function FreeShippingBar({ shortfall, freeByCoupon = false }) {
  const reached = shortfall === 0 || freeByCoupon;
  const progress = reached ? 100 : ((FREE_SHIPPING_MIN - shortfall) / FREE_SHIPPING_MIN) * 100;

  return (
    <div className="border border-line bg-white px-4 py-3.5 sm:px-5">
      <p className="flex items-center gap-2.5 text-sm text-ink">
        {reached ? (
          <>
            <PartyPopper className="size-4 shrink-0 text-gold-dark" />
            <span>
              Yay! Your order ships <span className="font-semibold">free</span>.
            </span>
          </>
        ) : (
          <>
            <Truck className="size-4 shrink-0 text-gold-dark" />
            <span>
              Add <span className="font-semibold">{formatPrice(shortfall)}</span> more for{' '}
              <span className="font-semibold">free delivery</span>.
            </span>
          </>
        )}
      </p>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-cream-dark">
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
