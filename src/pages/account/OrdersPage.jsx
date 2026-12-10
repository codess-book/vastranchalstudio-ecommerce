import { Package } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { PageTitle } from '@/components/account/OrderBits';
import { OrderCard, OrderCardSkeleton } from '@/components/account/OrderCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/features/auth/session';
import { useOrders } from '@/features/checkout/checkoutApi';
import { ORDER_FILTERS } from '@/features/checkout/orderStatus';
import { cn } from '@/utils/cn';

export default function OrdersPage() {
  const { user } = useAuth();
  const { data: orders, isPending } = useOrders(user);
  const [params, setParams] = useSearchParams();
  const active = ORDER_FILTERS.find((f) => f.value === params.get('show')) ?? ORDER_FILTERS[0];
  const shown = orders?.filter(active.test) ?? [];

  return (
    <div>
      <PageTitle title="My orders">
        {orders ? `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}` : 'Loading…'}
      </PageTitle>

      <div role="tablist" aria-label="Filter orders" className="mb-6 flex flex-wrap gap-2">
        {ORDER_FILTERS.map((filter) => {
          const count = orders?.filter(filter.test).length;
          const selected = filter.value === active.value;
          return (
            <button
              key={filter.value}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() =>
                setParams(filter.value === 'all' ? {} : { show: filter.value }, { replace: true })
              }
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-full border px-4 text-xs tracking-wide transition-colors',
                selected
                  ? 'border-primary bg-primary text-cream'
                  : 'border-line bg-white text-ink hover:border-ink',
              )}
            >
              {filter.label}
              {count > 0 && (
                <span className={cn('text-[10px]', selected ? 'text-gold' : 'text-muted')}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {isPending ? (
        <div className="space-y-4">
          <OrderCardSkeleton />
          <OrderCardSkeleton />
        </div>
      ) : shown.length ? (
        <ul className="space-y-4">
          {shown.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          className="border border-line bg-white"
          icon={<Package />}
          title={orders.length ? `No ${active.label.toLowerCase()} orders` : 'No orders yet'}
          description={
            orders.length
              ? 'Try another filter to see the rest of your orders.'
              : 'When you place an order, you can track it here.'
          }
          action={
            !orders.length && (
              <Button as={Link} to="/collections/new-arrivals">
                Start shopping
              </Button>
            )
          }
        />
      )}
    </div>
  );
}
