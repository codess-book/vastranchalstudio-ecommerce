import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PriceSummary } from '@/components/cart/PriceSummary';
import { colorName, sizeLine } from '@/i18n/words';
import { formatPrice } from '@/utils/format';

/** Items being ordered (collapsible) plus the price details. */
export function OrderSummaryPanel({ items, summary, children }) {
  const { t } = useTranslation('orders');
  return (
    <aside id="order-summary" className="scroll-mt-24 space-y-4 lg:sticky lg:top-28 lg:self-start">
      <details open className="group border border-line bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-xs font-medium tracking-[0.2em] text-ink uppercase sm:px-6 [&::-webkit-details-marker]:hidden">
          {t('checkout.yourOrder', { count: summary.count })}
          <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" />
        </summary>
        <ul className="max-h-80 space-y-4 overflow-y-auto border-t border-line px-5 py-4 sm:px-6">
          {items.map((line) => (
            <li key={line.id} className="flex gap-3">
              <div className="relative shrink-0">
                <img
                  src={line.image}
                  alt=""
                  className="aspect-[3/4] w-14 bg-cream-dark object-cover"
                />
                <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-cream">
                  {line.quantity}
                </span>
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="line-clamp-1 text-ink">{line.name}</p>
                <p className="text-xs text-muted">
                  {sizeLine(line.size)}
                  {line.color && ` · ${colorName(line.color)}`}
                </p>
              </div>
              <p className="text-sm font-medium text-ink">
                {formatPrice(line.price * line.quantity)}
              </p>
            </li>
          ))}
        </ul>
      </details>
      <PriceSummary summary={summary} />
      {children}
    </aside>
  );
}
