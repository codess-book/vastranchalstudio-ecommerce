import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';

function Row({ label, value, tone, strong }) {
  return (
    <div className={cn('flex items-center justify-between gap-4', strong && 'text-base')}>
      <dt className={strong ? 'font-semibold text-ink' : 'text-muted'}>{label}</dt>
      <dd
        className={cn(
          strong ? 'font-semibold text-ink' : 'text-ink',
          tone === 'save' && 'text-success',
        )}
      >
        {value}
      </dd>
    </div>
  );
}

/** Price details block (bag and checkout). `summary` comes from priceCart(). */
export function PriceSummary({ summary }) {
  return (
    <section aria-labelledby="price-details" className="border border-line bg-white p-5 sm:p-6">
      <h2
        id="price-details"
        className="font-sans text-xs font-medium tracking-[0.2em] text-ink uppercase"
      >
        Price details{' '}
        <span className="text-muted normal-case tracking-normal">
          ({summary.count} {summary.count === 1 ? 'item' : 'items'})
        </span>
      </h2>
      <dl className="mt-5 space-y-3 text-sm">
        <Row label="Total MRP" value={formatPrice(summary.mrp)} />
        {summary.productDiscount > 0 && (
          <Row
            label="Discount on MRP"
            value={`− ${formatPrice(summary.productDiscount)}`}
            tone="save"
          />
        )}
        {summary.couponDiscount > 0 && (
          <Row
            label={`Coupon (${summary.coupon.code})`}
            value={`− ${formatPrice(summary.couponDiscount)}`}
            tone="save"
          />
        )}
        <Row
          label="Delivery"
          value={
            summary.shipping === 0 ? (
              <span className="text-success">FREE</span>
            ) : (
              formatPrice(summary.shipping)
            )
          }
        />
        <div className="border-t border-line pt-4">
          <Row label="Total amount" value={formatPrice(summary.total)} strong />
        </div>
      </dl>
      {summary.savings > 0 && (
        <p className="mt-4 bg-success/10 px-3 py-2.5 text-center text-sm font-medium text-success">
          You save {formatPrice(summary.savings)} on this order
        </p>
      )}
    </section>
  );
}
