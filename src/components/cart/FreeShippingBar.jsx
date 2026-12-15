import { PartyPopper, Truck } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { FREE_SHIPPING_MIN } from '@/features/cart/pricing';
import { formatPrice } from '@/utils/format';

/** "Add ₹X more for free delivery" with a progress line. */
export function FreeShippingBar({
  shortfall,
  freeByCoupon = false,
  threshold = FREE_SHIPPING_MIN,
}) {
  const { t } = useTranslation('orders');
  const reached = shortfall === 0 || freeByCoupon;
  const progress = reached ? 100 : ((threshold - shortfall) / threshold) * 100;

  return (
    <div className="border border-line bg-white px-4 py-3.5 sm:px-5">
      <p className="flex items-center gap-2.5 text-sm text-ink">
        {reached ? (
          <>
            <PartyPopper className="size-4 shrink-0 text-gold-dark" />
            <span>
              <Trans
                t={t}
                i18nKey="bag.shipsFree"
                components={[<span className="font-semibold" />]}
              />
            </span>
          </>
        ) : (
          <>
            <Truck className="size-4 shrink-0 text-gold-dark" />
            <span>
              <Trans
                t={t}
                i18nKey="bag.addForFree"
                values={{ amount: formatPrice(shortfall) }}
                components={[
                  <span className="font-semibold" />,
                  <span className="font-semibold" />,
                ]}
              />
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
