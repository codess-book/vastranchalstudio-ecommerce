import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ItemThumbs, StatusBadge, StatusIcon } from '@/components/account/OrderBits';
import { orderHeadline } from '@/features/checkout/orderStatus';
import { formatDate, formatDay, formatPrice } from '@/utils/format';

/** One order in a list: number, date, total, status headline, thumbnails. */
export function OrderCard({ order }) {
  const { t } = useTranslation('orders');
  const count = order.items.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <article className="group border border-line bg-white transition-shadow hover:shadow-soft">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line bg-cream/50 px-5 py-3 text-xs text-muted sm:px-6">
        <dl className="flex flex-wrap gap-x-6 gap-y-1">
          <div className="flex gap-1.5">
            <dt>{t('card.order')}</dt>
            <dd className="font-medium tracking-wide text-ink">#{order.id}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>{t('card.placed')}</dt>
            <dd className="text-ink">{formatDate(order.createdAt)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>{t('card.total')}</dt>
            <dd className="font-medium text-ink">{formatPrice(order.summary.total)}</dd>
          </div>
        </dl>
        <StatusBadge status={order.status} />
      </header>
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <StatusIcon status={order.status} className="mt-0.5" />
          <div className="min-w-0">
            <p className="text-[15px] font-medium text-ink">{orderHeadline(order, formatDay, t)}</p>
            <p className="mt-1 truncate text-sm text-muted">
              {order.items[0].name}
              {order.items.length > 1 && ` ${t('card.more', { count: order.items.length - 1 })}`}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {t('items', { count })} · {t(`paidBy.${order.paymentMethod}`)}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-6 sm:justify-end">
          <ItemThumbs items={order.items} />
          <Link
            to={`/account/orders/${order.id}`}
            className="inline-flex h-10 shrink-0 items-center gap-2 border border-ink px-4 text-[11px] font-medium tracking-[0.18em] text-ink uppercase transition-colors hover:bg-primary hover:text-cream"
          >
            {t(
              order.status === 'delivered' || order.status === 'cancelled'
                ? 'card.details'
                : 'card.track',
            )}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function OrderCardSkeleton() {
  return <div className="h-44 animate-pulse border border-line bg-white" />;
}
