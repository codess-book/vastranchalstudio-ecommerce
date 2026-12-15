import { MessageCircle, Package, Truck } from 'lucide-react';
import { m } from 'motion/react';
import { useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router';
import { PriceSummary } from '@/components/cart/PriceSummary';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import { site } from '@/config/site';
import { useAppliedCoupon } from '@/features/cart/coupons';
import { useCart } from '@/features/cart/useCart';
import { formatAddress } from '@/features/checkout/addresses';
import { useOrder } from '@/features/checkout/checkoutApi';
import { colorName, sizeLine } from '@/i18n/words';
import NotFoundPage from '@/pages/NotFoundPage';
import { formatDay as day, formatPrice } from '@/utils/format';

/** Gold circle that draws itself, then a tick. */
function AnimatedCheck() {
  return (
    <svg viewBox="0 0 80 80" className="size-20" aria-hidden="true">
      <m.circle
        cx="40"
        cy="40"
        r="36"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="2.5"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
      <m.path
        d="M25 41 L35 51 L56 30"
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.7, duration: 0.45, ease: 'easeOut' }}
      />
    </svg>
  );
}

export default function OrderConfirmedPage() {
  const { t } = useTranslation('orders');
  const { orderId } = useParams();
  const { state } = useLocation();
  const { data: order, isPending, error } = useOrder(orderId);
  const cart = useCart();
  const coupon = useAppliedCoupon();
  const { clear } = cart;
  const { remove: removeCoupon } = coupon;

  // Arriving straight from checkout: empty the bag and drop the used coupon.
  useEffect(() => {
    if (state?.placed) {
      clear();
      removeCoupon();
    }
  }, [state, clear, removeCoupon]);

  if (error?.status === 404) return <NotFoundPage />;
  if (isPending || !order) {
    return (
      <Container className="max-w-3xl space-y-5 py-16">
        <Skeleton className="mx-auto size-20 rounded-full" />
        <Skeleton className="mx-auto h-10 w-72" />
        <Skeleton className="h-64 w-full" />
      </Container>
    );
  }

  const firstName = order.address.name.split(' ')[0];

  return (
    <Container className="max-w-4xl py-12 lg:py-20">
      <div className="flex flex-col items-center text-center">
        <AnimatedCheck />
        <m.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.5 }}
        >
          <p className="mt-6 text-[11px] font-medium tracking-[0.3em] text-gold-dark uppercase">
            {t('confirmed.eyebrow')}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-light text-ink lg:text-5xl">
            <Trans
              t={t}
              i18nKey="confirmed.thanks"
              values={{ name: firstName }}
              components={[<em className="text-gold-dark" />]}
            />
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
            {t('confirmed.received')}
            {order.address.email && ` ${t('confirmed.emailSent', { email: order.address.email })}`}
          </p>
          <p className="mt-5 inline-flex items-center gap-2 border border-line bg-white px-4 py-2 text-sm">
            {t('confirmed.number')}{' '}
            <span className="font-semibold tracking-wide text-ink">#{order.id}</span>
          </p>
        </m.div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <section className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2">
            <div className="bg-white p-5">
              <p className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-ink uppercase">
                <Truck className="size-4 text-gold-dark" />
                {t('confirmed.estimate')}
              </p>
              <p className="mt-2 text-sm font-medium text-ink">
                {order.estimatedDelivery
                  ? `${day(order.estimatedDelivery.from)} – ${day(order.estimatedDelivery.to)}`
                  : '—'}
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-ink uppercase">
                <Package className="size-4 text-gold-dark" />
                {t('detail.payment')}
              </p>
              <p className="mt-2 text-sm text-ink">
                {t(`paidBy.${order.paymentMethod}`)}{' '}
                <span className="text-muted">
                  ·{' '}
                  {order.paymentStatus === 'paid'
                    ? t('payState.paid')
                    : t('payState.payOnDelivery', { amount: formatPrice(order.summary.total) })}
                </span>
              </p>
            </div>
            <div className="bg-white p-5 sm:col-span-2">
              <p className="text-xs font-medium tracking-[0.2em] text-ink uppercase">
                {t('confirmed.deliveringTo')}
              </p>
              <p className="mt-2 text-sm font-medium text-ink">
                {order.address.name} · +91 {order.address.phone}
              </p>
              <p className="mt-1 text-sm text-muted">
                {formatAddress(order.address, t('payment.near'))}
              </p>
            </div>
          </section>

          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="font-sans text-xs font-medium tracking-[0.2em] text-ink uppercase">
              {t('confirmed.items')}
            </h2>
            <ul className="mt-5 space-y-4">
              {order.items.map((line) => (
                <li key={line.id} className="flex gap-4">
                  <img
                    src={line.image}
                    alt=""
                    className="aspect-[3/4] w-16 shrink-0 bg-cream-dark object-cover"
                  />
                  <div className="min-w-0 flex-1 text-sm">
                    <Link to={`/products/${line.slug}`} className="text-ink hover:text-gold-dark">
                      {line.name}
                    </Link>
                    <p className="mt-1 text-xs text-muted">
                      {sizeLine(line.size)}
                      {line.color && ` · ${colorName(line.color)}`} ·{' '}
                      {t('line.qty', { count: line.quantity })}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-ink">
                    {formatPrice(line.price * line.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-4">
          <PriceSummary summary={order.summary} />
          <Button as={Link} to="/collections/new-arrivals" fullWidth>
            {t('bag.continue')}
          </Button>
          <Button as={Link} to={`/account/orders/${order.id}`} variant="secondary" fullWidth>
            {t('confirmed.track')}
          </Button>
          <Button
            as="a"
            href={site.whatsappHref}
            target="_blank"
            rel="noreferrer"
            variant="outline"
            fullWidth
          >
            <MessageCircle className="size-4" />
            {t('confirmed.whatsapp')}
          </Button>
        </div>
      </div>
    </Container>
  );
}
