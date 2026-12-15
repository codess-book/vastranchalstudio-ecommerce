import { AlertCircle, Banknote, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate } from 'react-router';
import { VerifyEmailNotice } from '@/components/account/VerifyEmailNotice';
import { OrderSummaryPanel } from '@/components/checkout/OrderSummaryPanel';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { useAuth } from '@/features/auth/session';
import { formatAddress, useAddresses } from '@/features/checkout/addresses';
import {
  bagRequest,
  newIdempotencyKey,
  usePlaceOrder,
  useSetQuote,
} from '@/features/checkout/checkoutApi';
import { useCheckout } from '@/features/checkout/useCheckout';
import { apiErrorText } from '@/i18n';
import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';

/**
 * Online payment (UPI, cards, net banking, wallets) comes with Razorpay.
 * TODO(payments): turn on with the Razorpay checkout (pending_payment order,
 * popup, server-side signature check).
 */
const ONLINE_READY = false;

const METHODS = [
  { value: 'online', icon: Smartphone },
  { value: 'cod', icon: Banknote },
];

/** The server refused because the bag moved on: it sent the fresh quote. */
const REPRICED = ['PRICE_CHANGED', 'BAG_CHANGED'];

export default function PaymentPage() {
  const { t } = useTranslation('orders');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, applied, quote, summary, cod, ready, blocked, error, refetch } = useCheckout();
  const { selected: address, isLoading: addressLoading } = useAddresses();
  const setQuote = useSetQuote();
  const place = usePlaceOrder();
  const [chosen, setChosen] = useState(null);
  const [notice, setNotice] = useState(null);

  // One key per attempt: the same order details reuse it (a retry after a
  // lost connection returns the same order); any change gets a new one.
  const attempt = useRef({ signature: null, key: null });

  if (addressLoading) return null;
  if (!address) return <Navigate to="/checkout/address" replace />;

  const available = { online: ONLINE_READY, cod: Boolean(cod?.available) };
  const method = chosen && available[chosen] ? chosen : available.cod ? 'cod' : null;
  const couponCode = applied.coupon?.code;

  const keyFor = (details) => {
    const signature = JSON.stringify(details);
    if (attempt.current.signature !== signature) {
      attempt.current = { signature, key: newIdempotencyKey() };
    }
    return attempt.current.key;
  };

  const submit = () => {
    setNotice(null);
    const details = {
      items: bagRequest(cart.items),
      couponCode,
      addressId: address.id,
      paymentMethod: method,
      expectedTotal: summary.total,
    };
    place.mutate(
      { ...details, items: cart.items, key: keyFor(details) },
      {
        // The thank-you page empties the bag (emptying it here would send
        // the checkout back to the empty bag first).
        onSuccess: (order) => {
          navigate(`/order/${order.id}`, { replace: true, state: { placed: true } });
        },
        onError: (err) => {
          if (REPRICED.includes(err.code) && err.details?.quote) {
            setQuote(cart.items, couponCode, err.details.quote);
            setNotice(
              err.code === 'PRICE_CHANGED'
                ? t('payment.priceChanged', { total: formatPrice(err.details.quote.totals.total) })
                : t('checkout.bagChanged'),
            );
          } else {
            refetch();
          }
        },
      },
    );
  };

  const failure =
    notice ??
    (place.error && !REPRICED.includes(place.error.code) ? apiErrorText(place.error) : null);
  const canPlace = ready && !blocked && Boolean(method) && !place.isPending;

  const action = (compact) => (
    <Button
      size="lg"
      fullWidth
      onClick={submit}
      disabled={!canPlace}
      loading={place.isPending}
      className="whitespace-nowrap"
    >
      <Lock className="size-4" />
      {method === 'online'
        ? compact
          ? t('payment.payNow')
          : t('payment.pay', { amount: formatPrice(summary.total) })
        : t('payment.place')}
    </Button>
  );

  const codNote = (() => {
    if (!cod || cod.available) return t('payment.method.codDetail');
    return apiErrorText(cod.reason);
  })();

  return (
    <Container className="py-8 lg:py-12">
      <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
        <div className="space-y-8">
          <section aria-labelledby="deliver-to" className="border border-line bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="deliver-to"
                  className="font-sans text-xs font-medium tracking-[0.2em] text-ink uppercase"
                >
                  {t('payment.deliverTo')}
                </h2>
                <p className="mt-3 text-sm font-semibold text-ink">
                  {address.name}{' '}
                  <span className="font-normal text-muted">· +91 {address.phone}</span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {formatAddress(address, t('payment.near'))}
                </p>
              </div>
              <Link
                to="/checkout/address"
                className="shrink-0 text-xs font-medium tracking-[0.15em] text-gold-dark uppercase hover:underline"
              >
                {t('payment.change')}
              </Link>
            </div>
          </section>

          <section aria-labelledby="payment-title">
            <h1
              id="payment-title"
              className="mb-6 font-serif text-3xl font-light text-ink lg:text-4xl"
            >
              {t('payment.title')}
            </h1>

            {blocked && (
              <p
                role="alert"
                className="mb-5 flex items-start gap-3 border border-danger/30 bg-danger/5 p-4 text-sm text-danger"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>
                  {quote?.couponProblem && quote.ok
                    ? apiErrorText(quote.couponProblem)
                    : t('checkout.bagChanged')}{' '}
                  <Link to="/cart" className="font-medium underline underline-offset-4">
                    {t('checkout.backToBag')}
                  </Link>
                </span>
              </p>
            )}

            {(failure || error) && !blocked && (
              <p
                role="alert"
                className="mb-5 flex items-start gap-3 border border-danger/30 bg-danger/5 p-4 text-sm text-danger"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>
                  {failure ?? apiErrorText(error)}
                  {error && !failure && (
                    <button
                      type="button"
                      onClick={() => refetch()}
                      className="ml-2 font-medium underline underline-offset-4"
                    >
                      {t('payment.retry')}
                    </button>
                  )}
                </span>
              </p>
            )}

            {cod?.reason?.code === 'COD_EMAIL_UNCONFIRMED' && (
              <VerifyEmailNotice user={user} className="mb-5" />
            )}

            <div role="radiogroup" aria-label={t('payment.title')} className="space-y-3">
              {METHODS.map(({ value, icon: Icon }) => {
                const disabled = !available[value];
                const active = method === value;
                return (
                  <label
                    key={value}
                    className={cn(
                      'flex items-center gap-4 border bg-white p-4 transition-colors sm:p-5',
                      active
                        ? 'border-primary ring-1 ring-primary'
                        : 'border-line hover:border-muted/60',
                      disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                    )}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={value}
                      checked={active}
                      disabled={disabled}
                      onChange={() => {
                        setChosen(value);
                        setNotice(null);
                        place.reset();
                      }}
                      className="size-4 shrink-0 accent-primary"
                    />
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cream-dark text-gold-dark">
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink">
                        {t(`payment.method.${value}`)}
                      </span>
                      <span className="block text-xs text-muted">
                        {value === 'cod'
                          ? codNote
                          : ONLINE_READY
                            ? t('payment.method.onlineDetail')
                            : t('payment.method.onlineSoon')}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            {!method && ready && !blocked && cod?.reason?.code !== 'COD_EMAIL_UNCONFIRMED' && (
              <p className="mt-4 text-sm text-muted">{t('payment.noMethod')}</p>
            )}

            <p className="mt-6 flex items-center gap-2.5 text-xs text-muted">
              <ShieldCheck className="size-4 shrink-0 text-success" />
              {t('payment.secure')}
            </p>
          </section>
        </div>

        <OrderSummaryPanel items={cart.items} summary={summary}>
          <div className="hidden lg:block">{action(false)}</div>
        </OrderSummaryPanel>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <div className="flex-1">
          <p className="text-lg leading-tight font-semibold text-ink">
            {formatPrice(summary.total)}
          </p>
          <p className="text-xs text-muted">{method ? t(`payment.method.${method}`) : ''}</p>
        </div>
        <div className="flex-1">{action(true)}</div>
      </div>
    </Container>
  );
}
