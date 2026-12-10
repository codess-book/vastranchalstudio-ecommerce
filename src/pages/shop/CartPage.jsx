import { ArrowLeft, Lock, RotateCcw, ShieldCheck, ShoppingBag, Wallet } from 'lucide-react';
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
import { useAppliedCoupon } from '@/features/cart/coupons';
import { priceCart } from '@/features/cart/pricing';
import { useCart } from '@/features/cart/useCart';
import { EMPTY_FILTERS } from '@/features/catalog/filters';
import { useCollectionProducts } from '@/features/catalog/useCollectionProducts';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { formatPrice } from '@/utils/format';

const TRUST = [
  { icon: ShieldCheck, label: 'Secure payments' },
  { icon: RotateCcw, label: '7-day returns' },
  { icon: Wallet, label: 'Cash on Delivery' },
];

/** Bestsellers not already in the bag, as a "you may also like" row. */
function Suggestions({ exclude }) {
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
            Most loved
          </p>
          <h2 className="text-3xl font-light text-ink lg:text-4xl">
            You may also <em className="text-gold-dark">like</em>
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
  const navigate = useNavigate();
  const cart = useCart();
  const wishlist = useWishlist();
  const { coupon } = useAppliedCoupon();
  const summary = priceCart(cart.items, coupon);

  const removeLine = (line) => {
    const index = cart.items.findIndex((l) => l.id === line.id);
    cart.remove(line.id);
    toast(`${line.name} removed`, {
      action: { label: 'Undo', onClick: () => cart.restore(line, index) },
    });
  };

  const moveToWishlist = (line) => {
    wishlist.save({ ...line, images: [line.image] });
    cart.remove(line.id);
    toast.success('Moved to wishlist', { description: line.name });
  };

  if (cart.items.length === 0) {
    return (
      <>
        <Container className="py-16 lg:py-24">
          <EmptyState
            icon={<ShoppingBag />}
            title="Your bag is empty"
            description="Looks like you haven't added anything yet. Explore the collection and find something you love."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button as={Link} to="/collections/new-arrivals">
                  Shop new arrivals
                </Button>
                {wishlist.count > 0 && (
                  <Button as={Link} to="/wishlist" variant="secondary">
                    View wishlist ({wishlist.count})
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

  const placeOrder = () => navigate('/checkout');

  return (
    <>
      <Container className="pt-8 pb-12 lg:pt-12 lg:pb-20">
        <CheckoutSteps current={0} />

        <div className="mt-8 flex items-end justify-between gap-4 lg:mt-12">
          <h1 className="font-serif text-4xl font-light text-ink lg:text-5xl">
            Shopping <em className="text-gold-dark">bag</em>
            <span className="ml-3 align-middle font-sans text-sm text-muted">
              {summary.count} {summary.count === 1 ? 'item' : 'items'}
            </span>
          </h1>
          <Link
            to="/collections/all"
            className="hidden items-center gap-2 text-xs font-medium tracking-[0.18em] text-ink uppercase hover:text-gold-dark sm:inline-flex"
          >
            <ArrowLeft className="size-4" />
            Continue shopping
          </Link>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
          <div>
            <FreeShippingBar
              shortfall={summary.freeShippingShortfall}
              freeByCoupon={summary.coupon?.type === 'shipping' && summary.shipping === 0}
            />
            {summary.couponShortfall > 0 && (
              <p className="mt-3 text-sm text-gold-dark">
                Add {formatPrice(summary.couponShortfall)} more to use {summary.coupon.code}.
              </p>
            )}
            <div className="mt-8">
              {cart.items.map((line) => (
                <CartLine
                  key={line.id}
                  line={line}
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
            <CouponBox subtotal={summary.subtotal} />
            <PriceSummary summary={summary} />
            <Button size="lg" fullWidth onClick={placeOrder} className="hidden lg:inline-flex">
              <Lock className="size-4" />
              Place order
            </Button>
            <ul className="grid grid-cols-3 gap-2 pt-2 text-center">
              {TRUST.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex flex-col items-center gap-1.5 text-[11px] leading-tight text-muted"
                >
                  <Icon className="size-5 text-gold-dark" />
                  {label}
                </li>
              ))}
            </ul>
            <p className="text-center text-[11px] text-muted">
              UPI · Cards · Net banking · Wallets · Cash on Delivery
            </p>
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
            View price details
          </a>
        </div>
        <Button size="lg" onClick={placeOrder} className="flex-1">
          Place order
        </Button>
      </div>
    </>
  );
}
