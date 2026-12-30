import {
  AlertCircle,
  ArrowLeft,
  Lock,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { CartLine } from '@/components/cart/CartLine';
import { CheckoutSteps } from '@/components/cart/CheckoutSteps';
import { CouponBox } from '@/components/cart/CouponBox';
import { FreeShippingBar } from '@/components/cart/FreeShippingBar';
import { PriceSummary } from '@/components/cart/PriceSummary';
import { Reveal } from '@/components/motion/Reveal';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/features/auth/session';
import { EMPTY_FILTERS } from '@/features/catalog/filters';
import { useCollectionProducts } from '@/features/catalog/useCollectionProducts';
import { useCheckout } from '@/features/checkout/useCheckout';
import { warmAddressStep } from '@/features/checkout/warmCheckout';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { formatPrice } from '@/utils/format';

const TRUST = [
  { icon: ShieldCheck, key: 'secure' },
  { icon: RotateCcw, key: 'returns' },
  { icon: Wallet, key: 'cod' },
];

/** Bestsellers not already in the bag, as a "you may also like" row. */
function Suggestions({ exclude }) {
  const { t } = useTranslation('orders');
  const wishlist = useWishlist();
  const query = useCollectionProducts('bestsellers', EMPTY_FILTERS);
  const products = (query.data?.pages[0].data.products ?? [])
    .filter((p) => !exclude.includes(p.slug))
    .slice(0, 4);
  if (products.length === 0) return null;

  return (
    <section className="border-t border-line bg-white py-14 lg:py-20">
      <Container>
        <Reveal className="mb-8 lg:mb-12">
          <p className="mb-3 flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-gold-dark uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            {t('bag.mostLoved')}
          </p>
          <h2 className="text-3xl font-light text-ink lg:text-4xl">
            <Trans t={t} i18nKey="bag.alsoLike" components={[<em className="text-gold-dark" />]} />
          </h2>
        </Reveal>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {products.map((product, index) => (
            <Reveal as="li" key={product.slug} delay={index * 0.06}>
              <ProductCard
                product={product}
                wishlisted={wishlist.has(product.slug)}
                onToggleWishlist={wishlist.toggle}
              />
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export default function CartPage() {
  const { t } = useTranslation('orders');
  const navigate = useNavigate();
  const { cart, summary, problems, couponProblem, blocked, freeShippingMin } = useCheckout();
  const wishlist = useWishlist();
  const { user } = useAuth();
  const hasItems = cart.items.length > 0;
  // Signed in with something in the bag: get the address step ready now.
  useEffect(() => {
    if (user?.id && hasItems) warmAddressStep(user.id);
  }, [user?.id, hasItems]);

  const removeLine = (line) => {
    const index = cart.items.findIndex((l) => l.id === line.id);
    cart.remove(line.id);
    toast(t('bag.removed', { name: line.name }), {
      action: { label: t('bag.undo'), onClick: () => cart.restore(line, index) },
    });
  };

  const moveToWishlist = (line) => {
    wishlist.save({ ...line, images: [line.image] });
    cart.remove(line.id);
    toast.success(t('bag.moved'), { description: line.name });
  };

  if (cart.items.length === 0) {
    return (
      <>
        <Container className="py-16 lg:py-24">
          <EmptyState
            icon={<ShoppingBag />}
            title={t('bag.emptyTitle')}
            description={t('bag.emptyText')}
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button as={Link} to="/collections/new-arrivals">
                  {t('bag.shopNew')}
                </Button>
                {wishlist.count > 0 && (
                  <Button as={Link} to="/wishlist" variant="secondary">
                    {t('bag.viewWishlist', { count: wishlist.count })}
                  </Button>
                )}
              </div>
            }
          />
        </Container>
        <Suggestions exclude={[]} />
      </>
    );
  }

  // Straight to the first step (not /checkout, which only redirects there).
  const placeOrder = () => navigate('/checkout/address');

  return (
    <>
      <Container className="pt-8 pb-12 lg:pt-12 lg:pb-20">
        <CheckoutSteps current={0} />

        <div className="mt-8 flex items-end justify-between gap-4 lg:mt-12">
          <h1 className="font-serif text-4xl font-light text-ink lg:text-5xl">
            <Trans t={t} i18nKey="bag.title" components={[<em className="text-gold-dark" />]} />
            <span className="ml-3 align-middle font-sans text-sm text-muted">
              {t('items', { count: cart.count })}
            </span>
          </h1>
          <Link
            to="/collections/all"
            className="hidden items-center gap-2 text-xs font-medium tracking-[0.18em] text-ink uppercase hover:text-gold-dark sm:inline-flex"
          >
            <ArrowLeft className="size-4" />
            {t('bag.continue')}
          </Link>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
          <div>
            <FreeShippingBar
              shortfall={summary.freeShippingShortfall}
              freeByCoupon={summary.coupon?.type === 'shipping' && summary.shipping === 0}
              threshold={freeShippingMin}
            />
            {summary.couponShortfall > 0 && (
              <p className="mt-3 text-sm text-gold-dark">
                {t('bag.couponShort', {
                  amount: formatPrice(summary.couponShortfall),
                  code: summary.coupon.code,
                })}
              </p>
            )}
            {problems.size > 0 && (
              <p
                role="alert"
                className="mt-3 flex items-start gap-2.5 border border-danger/30 bg-danger/5 p-3.5 text-sm text-danger"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {t('bag.fixLines')}
              </p>
            )}
            <div className="mt-8">
              {cart.items.map((line) => (
                <CartLine
                  key={line.id}
                  line={line}
                  problem={problems.get(line.id)?.problem}
                  available={problems.get(line.id)?.available}
                  onQuantity={(quantity) => cart.setQuantity(line.id, quantity)}
                  onSize={(size) => cart.changeSize(line.id, size)}
                  onRemove={() => removeLine(line)}
                  onMoveToWishlist={() => moveToWishlist(line)}
                />
              ))}
            </div>
          </div>

          <aside
            id="order-summary"
            className="scroll-mt-24 space-y-4 lg:sticky lg:top-28 lg:self-start"
          >
            <CouponBox
              subtotal={summary.subtotal}
              discount={summary.couponDiscount}
              problem={couponProblem}
            />
            <PriceSummary summary={summary} />
            <Button
              size="lg"
              fullWidth
              onClick={placeOrder}
              disabled={blocked}
              className="hidden lg:inline-flex"
            >
              <Lock className="size-4" />
              {t('bag.placeOrder')}
            </Button>
            <ul className="grid grid-cols-3 gap-2 pt-2 text-center">
              {TRUST.map(({ icon: Icon, key }) => (
                <li
                  key={key}
                  className="flex flex-col items-center gap-1.5 text-[11px] leading-tight text-muted"
                >
                  <Icon className="size-5 text-gold-dark" />
                  {t(`bag.trust.${key}`)}
                </li>
              ))}
            </ul>
            <p className="text-center text-[11px] text-muted">{t('bag.methods')}</p>
          </aside>
        </div>
      </Container>

      <Suggestions exclude={cart.items.map((line) => line.slug)} />

      {/* Phones: total and Place order fixed to the bottom. */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <div className="flex-1">
          <p className="text-lg leading-tight font-semibold text-ink">
            {formatPrice(summary.total)}
          </p>
          <a href="#order-summary" className="text-xs font-medium text-gold-dark">
            {t('bag.viewPrice')}
          </a>
        </div>
        <Button size="lg" onClick={placeOrder} disabled={blocked} className="flex-1">
          {t('bag.placeOrder')}
        </Button>
      </div>
    </>
  );
}
