import { ArrowLeft, FileText, MessageCircle, RotateCcw, Star, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { CancelOrderModal } from '@/components/account/CancelOrderModal';
import { SectionCard, StatusBadge } from '@/components/account/OrderBits';
import { OrderTimeline } from '@/components/account/OrderTimeline';
import { ReturnStatus } from '@/components/account/ReturnStatus';
import { PriceSummary } from '@/components/cart/PriceSummary';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { site } from '@/config/site';
import { useAuth } from '@/features/auth/session';
import { formatAddress } from '@/features/checkout/addresses';
import { canCancel, useOrder } from '@/features/checkout/checkoutApi';
import { PAYMENT_LABELS, RETURN_DAYS, returnDaysLeft } from '@/features/checkout/orderStatus';
import { formatDateTime, formatDay, formatPrice } from '@/utils/format';

/** An invoice exists once the order has been handed to the courier. */
const INVOICE_STATUSES = ['shipped', 'out_for_delivery', 'delivered'];

const helpLink = (order, topic) =>
  site.whatsappLink(`Hi! I need help with order #${order.id}: ${topic}`);

function paymentLine(order) {
  switch (order.paymentStatus) {
    case 'paid':
      return { text: 'Paid', tone: 'text-success' };
    case 'refund_initiated':
      return { text: 'Refund initiated · 5–7 business days', tone: 'text-gold-dark' };
    case 'not_charged':
      return { text: 'Not charged', tone: 'text-muted' };
    default:
      return { text: `Pay ${formatPrice(order.summary.total)} on delivery`, tone: 'text-ink' };
  }
}

const BackLink = () => (
  <Link
    to="/account/orders"
    className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-muted uppercase hover:text-ink"
  >
    <ArrowLeft className="size-4" /> All orders
  </Link>
);

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const { data: order, isPending, error } = useOrder(orderId);
  const [cancelling, setCancelling] = useState(false);

  if (isPending) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  // Someone else's order looks exactly like a missing one.
  if (error || (order.userId && order.userId !== user.id)) {
    return (
      <EmptyState
        className="border border-line bg-white"
        title="Order not found"
        description="We couldn't find this order in your account."
        action={<BackLink />}
      />
    );
  }

  const daysLeft = returnDaysLeft(order);
  const payment = paymentLine(order);
  const delivered = order.status === 'delivered';

  return (
    <div>
      <BackLink />
      <div className="mt-5 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-3xl font-light text-ink">
              Order{' '}
              <span className="font-sans text-xl font-normal tracking-wide sm:text-2xl">
                #{order.id}
              </span>
            </h2>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {INVOICE_STATUSES.includes(order.status) && (
            <Button
              as={Link}
              to={`/account/orders/${order.id}/invoice`}
              variant="outline"
              size="sm"
            >
              <FileText className="size-4" /> Invoice
            </Button>
          )}
          <Button
            as="a"
            href={helpLink(order, 'question about my order')}
            target="_blank"
            rel="noreferrer"
            variant="outline"
            size="sm"
          >
            <MessageCircle className="size-4" /> Need help?
          </Button>
        </div>
      </div>

      {order.returnRequest && (
        <div className="mb-6">
          <ReturnStatus order={order} />
        </div>
      )}

      {daysLeft > 0 && !order.returnRequest && (
        <div className="mb-6 flex flex-col gap-4 border border-gold/40 bg-gold-light/30 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <RotateCcw className="mt-0.5 size-5 shrink-0 text-gold-dark" />
            <div>
              <p className="text-sm font-medium text-ink">
                Not the right fit? Return or exchange within {daysLeft}{' '}
                {daysLeft === 1 ? 'day' : 'days'}.
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Free pickup from your address. Tags must be intact ({RETURN_DAYS}-day policy).
              </p>
            </div>
          </div>
          <Button as={Link} to={`/account/orders/${order.id}/return`} size="sm">
            Request return
          </Button>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <SectionCard
            title={order.status === 'cancelled' ? 'Order status' : 'Track your order'}
            action={
              !delivered &&
              order.status !== 'cancelled' && (
                <span className="text-xs text-muted">
                  Arriving by{' '}
                  <span className="font-medium text-ink">
                    {formatDay(order.estimatedDelivery.to)}
                  </span>
                </span>
              )
            }
          >
            <OrderTimeline order={order} />
            {order.courier && order.status !== 'cancelled' && (
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-line pt-5 text-sm">
                <span className="flex items-center gap-2 text-ink">
                  <Truck className="size-4 text-gold-dark" /> {order.courier.name}
                </span>
                <span className="text-muted">
                  Tracking ID{' '}
                  <span className="font-medium tracking-wide text-ink">{order.courier.awb}</span>
                </span>
              </div>
            )}
          </SectionCard>

          <SectionCard title={`Items (${order.items.length})`}>
            <ul className="divide-y divide-line">
              {order.items.map((line) => (
                <li key={line.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <Link to={`/products/${line.slug}`} className="shrink-0">
                    <img
                      src={line.image}
                      alt=""
                      className="aspect-[3/4] w-20 bg-cream-dark object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-4">
                      <Link
                        to={`/products/${line.slug}`}
                        className="text-sm text-ink hover:text-gold-dark"
                      >
                        {line.name}
                      </Link>
                      <p className="text-sm font-medium whitespace-nowrap text-ink">
                        {formatPrice(line.price * line.quantity)}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      Size {line.size}
                      {line.color && ` · ${line.color}`} · Qty {line.quantity}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                      {delivered && (
                        <Link
                          to={`/products/${line.slug}#reviews`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] text-gold-dark uppercase hover:text-ink"
                        >
                          <Star className="size-3.5" /> Rate & review
                        </Link>
                      )}
                      {(delivered || order.status === 'cancelled') && (
                        <Link
                          to={`/products/${line.slug}`}
                          className="text-xs font-medium tracking-[0.12em] text-ink uppercase hover:text-gold-dark"
                        >
                          Buy again
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="Delivery address">
            <p className="text-sm font-medium text-ink">{order.address.name}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {formatAddress(order.address)}
            </p>
            <p className="mt-2 text-sm text-ink">+91 {order.address.phone}</p>
          </SectionCard>

          <SectionCard title="Payment">
            <p className="text-sm text-ink">{PAYMENT_LABELS[order.paymentMethod]}</p>
            <p className={`mt-1 text-sm ${payment.tone}`}>{payment.text}</p>
          </SectionCard>

          <PriceSummary summary={order.summary} />

          {canCancel(order) && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setCancelling(true)}
                className="text-xs font-medium tracking-[0.18em] text-muted uppercase underline-offset-4 hover:text-danger hover:underline"
              >
                Cancel order
              </button>
              <p className="mt-1 text-[11px] text-muted">Possible until your order ships.</p>
            </div>
          )}
        </div>
      </div>

      <CancelOrderModal order={order} open={cancelling} onOpenChange={setCancelling} />
    </div>
  );
}
