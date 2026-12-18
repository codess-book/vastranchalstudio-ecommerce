import { useTranslation } from 'react-i18next';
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

/**
 * Price details block (bag, checkout and orders). `summary` comes from
 * priceCart() or the server's quote (quoteSummary) or order.
 */
export function PriceSummary({ summary }) {
  const { t } = useTranslation('orders');
  return (
    <section aria-labelledby="price-details" className="border border-line bg-white p-5 sm:p-6">
      <h2
        id="price-details"
        className="font-sans text-xs font-medium tracking-[0.2em] text-ink uppercase"
      >
        {t('price.title')}{' '}
        <span className="text-muted normal-case tracking-normal">
          ({t('items', { count: summary.count })})
        </span>
      </h2>
      <dl className="mt-5 space-y-3 text-sm">
        <Row label={t('price.mrp')} value={formatPrice(summary.mrp)} />
        {summary.productDiscount > 0 && (
          <Row
            label={t('price.discount')}
            value={`− ${formatPrice(summary.productDiscount)}`}
            tone="save"
          />
        )}
        {summary.couponDiscount > 0 && (
          <Row
            label={t('price.coupon', { code: summary.coupon.code })}
            value={`− ${formatPrice(summary.couponDiscount)}`}
            tone="save"
          />
        )}
        <Row
          label={t('price.delivery')}
          value={
            summary.shipping === 0 ? (
              <span className="text-success">{t('price.free')}</span>
            ) : (
              formatPrice(summary.shipping)
            )
          }
        />
        {summary.codFee > 0 && (
          <Row label={t('price.codFee')} value={formatPrice(summary.codFee)} />
        )}
        <div className="border-t border-line pt-4">
          <Row label={t('price.total')} value={formatPrice(summary.total)} strong />
        </div>
      </dl>
      {summary.savings > 0 && (
        <p className="mt-4 bg-success/10 px-3 py-2.5 text-center text-sm font-medium text-success">
          {t('price.youSave', { amount: formatPrice(summary.savings) })}
        </p>
      )}
    </section>
  );
}
