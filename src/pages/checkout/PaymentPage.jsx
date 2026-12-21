import { AlertCircle, Banknote, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate } from 'react-router';
import { VerifyEmailNotice } from '@/components/account/VerifyEmailNotice';
import { OrderSummaryPanel } from '@/components/checkout/OrderSummaryPanel';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { useAuth } from '@/features/auth/session';
import { formatAddress, useAddresses } from '@/features/checkout/addresses';
import {
  abandonPayment,
  bagRequest,
  newIdempotencyKey,
  resumePayment,
  usePaymentDone,
  usePlaceOrder,
  useSetQuote,
  verifyPayment,
} from '@/features/checkout/checkoutApi';
import { openRazorpay } from '@/features/checkout/razorpayCheckout';
import { useCheckout } from '@/features/checkout/useCheckout';
import { apiErrorText } from '@/i18n';
import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';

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
  const {
    cart,
    applied,
    quote,
    summary: quoted,
    cod,
    online,
    ready,
    blocked,
    error,
    refetch,
  } = useCheckout();
  const { selected: address, isLoading: addressLoading } = useAddresses();
  const setQuote = useSetQuote();
  const place = usePlaceOrder();
  const [chosen, setChosen] = useState(null);
  const [notice, setNotice] = useState(null);
  const paymentDone = usePaymentDone();
  // Razorpay's window is open, or its answer is being checked.
  const [paying, setPaying] = useState(false);
  // An online order whose window was closed before paying: { number, checkout }.
  const [unfinished, setUnfinished] = useState(null);
  // What happened to the payment: { text, link? }.
  const [payNote, setPayNote] = useState(null);

  // One key per attempt: the same order details reuse it (a retry after a
  // lost connection returns the same order); any change gets a new one.
  const attempt = useRef({ signature: null, key: null });

  // Email confirmed in another tab, or just now with the code: ask for the
  // quote again, so Cash on Delivery opens up.
  const codNeedsEmail = cod?.reason?.code === 'COD_EMAIL_UNCONFIRMED';
  const emailVerified = Boolean(user?.emailVerified);
  useEffect(() => {
    if (codNeedsEmail && emailVerified) refetch();
  }, [codNeedsEmail, emailVerified, refetch]);

  if (addressLoading) return null;
  if (!address) return <Navigate to="/checkout/address" replace />;

  const available = { online: Boolean(online?.available), cod: Boolean(cod?.available) };
  // Prepaid first when it is on (fewer orders refused at the door), else COD.
  const method =
    chosen && available[chosen]
      ? chosen
      : available.online
        ? 'online'
        : available.cod
          ? 'cod'
          : null;
  // Cash on Delivery adds its charge (Settings → Shipping); online pays the quoted total.
  const codFee = method === 'cod' ? (cod?.fee ?? 0) : 0;
  const summary = codFee ? { ...quoted, codFee, total: quoted.total + codFee } : quoted;
  const couponCode = applied.coupon?.code;

  const keyFor = (details) => {
    const signature = JSON.stringify(details);
    if (attempt.current.signature !== signature) {
      attempt.current = { signature, key: newIdempotencyKey() };
    }
    return attempt.current.key;
  };

  /**
   * Opens Razorpay's window for an unpaid order, then lets the server check
   * the answer. Only the server's "paid" makes it an order.
   */
  const pay = async (number, checkout) => {
    setPaying(true);
    setPayNote(null);
    try {
      const answer = await openRazorpay(checkout, {
        description: t('payment.windowFor', { number }),
      });
      const order = await verifyPayment({ number, ...answer });
      paymentDone(order);
      navigate(`/order/${order.id}`, { replace: true, state: { placed: true } });
    } catch (err) {
      if (err.code === 'PAYMENT_WINDOW_CLOSED' || err.code === 'PAYMENT_SCRIPT_FAILED') {
        setUnfinished({ number, checkout });
        setPayNote({
          text:
            err.code === 'PAYMENT_SCRIPT_FAILED'
              ? t('payment.scriptFailed')
              : err.failed
                ? t('payment.failed')
                : t('payment.unfinished'),
        });
      } else if (err.code === 'PAYMENT_REFUNDED_SOLD_OUT') {
        setUnfinished(null);
        setPayNote({ text: apiErrorText(err) });
        refetch();
      } else {
        // Paid, but the answer could not be checked (connection, still in
        // progress): the server finds the payment by itself within minutes.
        setUnfinished(null);
        setPayNote({ text: t('payment.checking'), link: true });
      }
    } finally {
      setPaying(false);
    }
  };

  const payAgain = async () => {
    setPayNote(null);
    try {
      await pay(unfinished.number, await resumePayment(unfinished.number));
    } catch (err) {
      setUnfinished(null);
      setPayNote({ text: apiErrorText(err) });
      refetch();
    }
  };

  /** Stops the unfinished payment, so its pieces are free for another way to pay. */
  const stopPaying = async () => {
    if (!unfinished) return;
    const { number } = unfinished;
    setUnfinished(null);
    setPayNote(null);
    try {
      const result = await abandonPayment(number);
      // The money had arrived after all: it is a real order.
      if (result.status === 'placed') {
        navigate(`/order/${number}`, { replace: true, state: { placed: true } });
        return;
      }
    } catch {
      // The hold ends by itself within minutes.
    }
    refetch();
  };

  const submit = () => {
    setNotice(null);
    if (method === 'online' && unfinished) {
      payAgain();
      return;
    }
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
          if (order.checkout) {
            pay(order.number, order.checkout);
            return;
          }
          navigate(`/order/${order.id}`, { replace: true, state: { placed: true } });
        },
        onError: (err) => {
          if (REPRICED.includes(err.code) && err.details?.quote) {
            setQuote(cart.items, couponCode, err.details.quote);
            setNotice(
              err.code === 'PRICE_CHANGED'
                ? t('payment.priceChanged', {
                    total: formatPrice(err.params?.total ?? err.details.quote.totals.total),
                  })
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
  const busy = place.isPending || paying;
  // While a payment is unfinished its own pieces are held, so the fresh
  // quote may call them sold out: paying for that order again is still fine.
  const canPlace =
    Boolean(method) && !busy && (method === 'online' && unfinished ? true : ready && !blocked);

  const action = (compact) => (
    <Button
      size="lg"
      fullWidth
      onClick={submit}
      disabled={!canPlace}
      loading={busy}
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
    if (!cod || cod.available) {
      return cod?.fee
        ? t('payment.method.codDetailFee', { fee: formatPrice(cod.fee) })
        : t('payment.method.codDetail');
    }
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

            {blocked && !unfinished && (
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

            {payNote && (
              <p
                role="alert"
                className="mb-5 flex items-start gap-3 border border-gold/40 bg-gold/10 p-4 text-sm text-ink"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-gold-dark" />
                <span>
                  {payNote.text}
                  {payNote.link && (
                    <Link
                      to="/account/orders"
                      className="ml-2 font-medium underline underline-offset-4"
                    >
                      {t('payment.myOrders')}
                    </Link>
                  )}
                  {unfinished && (
                    <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                      <button
                        type="button"
                        onClick={payAgain}
                        disabled={busy}
                        className="font-medium underline underline-offset-4"
                      >
                        {t('payment.payAgain')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          stopPaying();
                          if (available.cod) setChosen('cod');
                        }}
                        disabled={busy}
                        className="font-medium text-muted underline underline-offset-4"
                      >
                        {t('payment.otherWay')}
                      </button>
                    </span>
                  )}
                </span>
              </p>
            )}

            <div role="radiogroup" aria-label={t('payment.title')} className="space-y-3">
              {METHODS.map(({ value, icon: Icon }) => {
                const disabled = !available[value];
                const active = method === value;
                return (
                  <Fragment key={value}>
                    <label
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
                        disabled={disabled || busy}
                        onChange={() => {
                          setChosen(value);
                          setNotice(null);
                          place.reset();
                          // Paying another way: the unfinished payment lets go of its pieces.
                          if (value !== 'online' && unfinished) stopPaying();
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
                            : available.online || !online
                              ? cod?.available && cod.fee
                                ? t('payment.method.onlineSave', { fee: formatPrice(cod.fee) })
                                : t('payment.method.onlineDetail')
                              : t('payment.method.onlineSoon')}
                        </span>
                      </span>
                    </label>
                    {value === 'cod' && codNeedsEmail && user && (
                      <VerifyEmailNotice
                        user={user}
                        title={t('payment.verifyForCod')}
                        onVerified={() => {
                          if (!unfinished) setChosen('cod');
                        }}
                      />
                    )}
                  </Fragment>
                );
              })}
            </div>

            {!method && ready && !blocked && !codNeedsEmail && (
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
