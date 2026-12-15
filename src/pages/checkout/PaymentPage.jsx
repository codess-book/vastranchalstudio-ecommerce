import { useMutation } from '@tanstack/react-query';
import {
  AlertCircle,
  Banknote,
  Building2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { DemoPaymentModal } from '@/components/checkout/DemoPaymentModal';
import { OrderSummaryPanel } from '@/components/checkout/OrderSummaryPanel';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { useAppliedCoupon } from '@/features/cart/coupons';
import { priceCart } from '@/features/cart/pricing';
import { useCart } from '@/features/cart/useCart';
import { formatAddress, useAddresses } from '@/features/checkout/addresses';
import { COD_LIMIT, placeOrder } from '@/features/checkout/checkoutApi';
import { useAuth } from '@/features/auth/session';
import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';

const METHODS = [
  {
    value: 'upi',
    label: 'UPI',
    detail: 'Google Pay, PhonePe, Paytm or any UPI app',
    icon: Smartphone,
  },
  {
    value: 'card',
    label: 'Credit / Debit card',
    detail: 'Visa, Mastercard, RuPay, Amex',
    icon: CreditCard,
  },
  { value: 'netbanking', label: 'Net banking', detail: 'All major banks', icon: Building2 },
  { value: 'wallet', label: 'Wallets', detail: 'Paytm, Amazon Pay, Mobikwik', icon: Wallet },
  {
    value: 'cod',
    label: 'Cash on Delivery',
    detail: 'Pay by cash or UPI when your order arrives',
    icon: Banknote,
  },
];

export default function PaymentPage() {
  const navigate = useNavigate();
  const cart = useCart();
  const { user } = useAuth();
  const { coupon } = useAppliedCoupon();
  const { selected: address, isLoading: addressLoading } = useAddresses();
  const summary = priceCart(cart.items, coupon);
  const [method, setMethod] = useState('upi');
  const [paying, setPaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const order = useMutation({
    mutationFn: placeOrder,
    onSuccess: ({ data }) =>
      navigate(`/order/${data.id}`, { replace: true, state: { placed: true } }),
  });

  if (addressLoading) return null;
  if (!address) return <Navigate to="/checkout/address" replace />;

  const codBlocked = summary.total > COD_LIMIT;
  const chosen = METHODS.find((m) => m.value === method);
  const submit = () =>
    order.mutate({ userId: user.id, items: cart.items, summary, address, paymentMethod: method });

  const pay = () => {
    setFailed(false);
    if (method === 'cod') submit();
    else setPaying(true);
  };

  // The mobile bar already shows the total, so its button stays short.
  const action = (compact) => (
    <Button
      size="lg"
      fullWidth
      onClick={pay}
      loading={order.isPending}
      className="whitespace-nowrap"
    >
      <Lock className="size-4" />
      {method === 'cod' ? 'Place order' : compact ? 'Pay now' : `Pay ${formatPrice(summary.total)}`}
    </Button>
  );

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
                  Deliver to
                </h2>
                <p className="mt-3 text-sm font-semibold text-ink">
                  {address.name}{' '}
                  <span className="font-normal text-muted">· +91 {address.phone}</span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{formatAddress(address)}</p>
              </div>
              <Link
                to="/checkout/address"
                className="shrink-0 text-xs font-medium tracking-[0.15em] text-gold-dark uppercase hover:underline"
              >
                Change
              </Link>
            </div>
          </section>

          <section aria-labelledby="payment-title">
            <h1
              id="payment-title"
              className="mb-6 font-serif text-3xl font-light text-ink lg:text-4xl"
            >
              Payment method
            </h1>

            {(failed || order.isError) && (
              <p
                role="alert"
                className="mb-5 flex items-start gap-3 border border-danger/30 bg-danger/5 p-4 text-sm text-danger"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {order.isError
                  ? order.error.message
                  : 'Payment failed. No money was taken. Please try again or choose another method.'}
              </p>
            )}

            <div role="radiogroup" aria-label="Payment method" className="space-y-3">
              {METHODS.map(({ value, label, detail, icon: Icon }) => {
                const disabled = value === 'cod' && codBlocked;
                const active = method === value;
                return (
                  <label
                    key={value}
                    className={cn(
                      'flex cursor-pointer items-center gap-4 border bg-white p-4 transition-colors sm:p-5',
                      active
                        ? 'border-primary ring-1 ring-primary'
                        : 'border-line hover:border-muted/60',
                      disabled && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={value}
                      checked={active}
                      disabled={disabled}
                      onChange={() => {
                        setMethod(value);
                        setFailed(false);
                        order.reset();
                      }}
                      className="size-4 shrink-0 accent-primary"
                    />
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cream-dark text-gold-dark">
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink">{label}</span>
                      <span className="block text-xs text-muted">
                        {disabled ? `Available on orders up to ${formatPrice(COD_LIMIT)}` : detail}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            <p className="mt-6 flex items-center gap-2.5 text-xs text-muted">
              <ShieldCheck className="size-4 shrink-0 text-success" />
              Payments are processed securely by Razorpay. We never see or store your card or UPI
              details.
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
          <p className="text-xs text-muted">{chosen.label}</p>
        </div>
        <div className="flex-1">{action(true)}</div>
      </div>

      <DemoPaymentModal
        open={paying}
        amount={summary.total}
        method={chosen.label}
        onCancel={() => setPaying(false)}
        onFailure={() => {
          setPaying(false);
          setFailed(true);
        }}
        onSuccess={() => {
          setPaying(false);
          submit();
        }}
      />
    </Container>
  );
}
