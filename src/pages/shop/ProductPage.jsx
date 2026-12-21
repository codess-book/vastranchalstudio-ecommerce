import {
  ArrowRight,
  BellRing,
  ChevronDown,
  ChevronRight,
  Clock,
  Heart,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { AnimatePresence, m, useAnimationControls } from 'motion/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { Reveal } from '@/components/motion/Reveal';
import { DeliveryCheck } from '@/components/product/DeliveryCheck';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ProductReviews } from '@/components/product/ProductReviews';
import { NotifyMeModal } from '@/components/product/NotifyMeModal';
import { SizeGuide } from '@/components/product/SizeGuide';
import { Stars } from '@/components/product/Stars';
import { Button } from '@/components/ui/Button';
import { ColorSwatches } from '@/components/ui/ColorSwatches';
import { Container } from '@/components/ui/Container';
import { Emphasis } from '@/components/ui/Emphasis';
import { Price } from '@/components/ui/Price';
import { SizeSelector } from '@/components/ui/SizeSelector';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  COD_ENABLED,
  DELIVERY_DAYS,
  DISPATCH_HOURS,
  FREE_SHIPPING_MIN,
  RETURN_DAYS,
} from '@/config/commerce';
import { useCart } from '@/features/cart/useCart';
import { flyHeart } from '@/lib/flyHeart';
import { packBag } from '@/lib/packBag';
import { useProduct } from '@/features/catalog/useProduct';
import { useWishlist } from '@/features/wishlist/useWishlist';
import NotFoundPage from '@/pages/NotFoundPage';
import { badgeText, sizeText } from '@/i18n/words';
import { cn } from '@/utils/cn';
import { sized } from '@/utils/image';
import { formatPrice } from '@/utils/format';
import { Seo } from '@/components/seo/Seo';
import { absolute, breadcrumbs, snippet } from '@/lib/seo';
import { site } from '@/config/site';

/** The three promises under the buttons, from the store's settings. */
const promises = (t) =>
  [
    COD_ENABLED && { icon: Wallet, label: t('product.promises.cod') },
    { icon: RotateCcw, label: t('product.promises.returns', { count: RETURN_DAYS }) },
    { icon: ShieldCheck, label: t('product.promises.secure') },
  ].filter(Boolean);

function Accordion({ title, children, defaultOpen = false }) {
  return (
    <details open={defaultOpen} className="group border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-xs font-medium tracking-[0.2em] text-ink uppercase [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-6 text-sm leading-relaxed text-muted">{children}</div>
    </details>
  );
}

function ProductSkeleton() {
  return (
    <Container className="grid gap-10 py-6 lg:grid-cols-[1.25fr_1fr] lg:py-10">
      <Skeleton className="aspect-[3/4] w-full lg:aspect-[4/5]" />
      <div className="space-y-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-4/5" />
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-13 w-full" />
      </div>
    </Container>
  );
}

/**
 * Desktop: once the main Add-to-bag button scrolls out of view, a slim bar
 * with the product, price and button slides in under the header.
 */
function StickyBuyBar({ target, product, chosenSize, action }) {
  const { t } = useTranslation('catalog');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!target) return undefined;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [target]);

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          initial={{ y: '-100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed inset-x-0 top-20 z-30 hidden border-b border-line bg-white/95 shadow-soft backdrop-blur-md lg:block"
        >
          <Container className="flex h-18 items-center gap-5">
            <img src={sized(product.images[0], 120)} alt="" className="h-14 w-11 object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{product.name}</p>
              <p className="text-sm text-muted">
                <span className="font-semibold text-ink">{formatPrice(product.price)}</span>
                {product.mrp > product.price && (
                  <span className="ml-2 line-through">{formatPrice(product.mrp)}</span>
                )}
                {chosenSize && (
                  <span className="ml-3">
                    · {t('product.sizeShort', { size: sizeText(chosenSize) })}
                  </span>
                )}
              </p>
            </div>
            <div className="w-60">{action}</div>
          </Container>
        </m.div>
      )}
    </AnimatePresence>
  );
}

/** Title, description, preview photo and Google's product details (price, stock, stars). */
function ProductSeo({ product }) {
  const path = `/products/${product.slug}`;
  const inStock = !product.sizeOptions.every((o) => !o.available);
  const description = snippet(
    product.description ||
      `${product.name} by ${site.name}. Women's ${product.categoryLabel.toLowerCase()} with easy returns and delivery across India.`,
  );
  return (
    <Seo
      title={product.name}
      description={description}
      path={path}
      image={product.images[0]}
      type="product"
      jsonLd={[
        {
          '@type': 'Product',
          name: product.name,
          description,
          sku: product.sku,
          image: product.images.slice(0, 6),
          category: product.categoryLabel,
          brand: { '@type': 'Brand', name: site.name },
          ...(product.colors[0] && { color: product.colors.map((c) => c.name).join(', ') }),
          offers: {
            '@type': 'Offer',
            url: absolute(path),
            priceCurrency: 'INR',
            price: product.price,
            availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@type': 'Organization', name: site.name },
          },
          ...(product.reviewCount > 0 && {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: product.rating,
              reviewCount: product.reviewCount,
            },
          }),
        },
        breadcrumbs([
          { name: 'Home', path: '/' },
          { name: product.categoryLabel, path: `/collections/${product.category}` },
          { name: product.name, path },
        ]),
      ]}
    />
  );
}

function ProductView({ slug }) {
  const { t } = useTranslation('catalog');
  const navigate = useNavigate();
  const { data, isPending, error } = useProduct(slug);
  const cart = useCart();
  const wishlist = useWishlist();
  const shake = useAnimationControls();

  // Selections start fresh for every product (the view is keyed by slug).
  const [color, setColor] = useState(null);
  const [size, setSize] = useState(null);
  const [sizeError, setSizeError] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const [flying, setFlying] = useState(false);
  const [actionsEl, setActionsEl] = useState(null);
  // undefined = closed, null = open without a size, 'M' = open for that size.
  const [notifySize, setNotifySize] = useState(undefined);

  if (error?.status === 404) return <NotFoundPage />;
  if (isPending || !data) return <ProductSkeleton />;

  const { product, related } = data;
  const onlySize = product.sizeOptions.length === 1 ? product.sizeOptions[0].value : null;
  const chosenSize = size ?? onlySize;
  const chosenColor = color ?? product.colors[0]?.name;
  const saved = wishlist.has(product.slug);
  const toggleSaved = (e) => {
    if (!saved) flyHeart({ button: e.currentTarget, image: product.images[0] });
    wishlist.toggle(product);
  };
  const soldOut = product.sizeOptions.every((option) => !option.available);

  const addToBag = async () => {
    if (flying) return;
    if (!chosenSize) {
      setSizeError(true);
      shake.start({ x: [0, -8, 8, -6, 6, 0], transition: { duration: 0.4 } });
      document
        .getElementById('size-picker')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    // A hand packs it into a shopping bag; the count ticks up as it drops in.
    setFlying(true);
    await packBag({ image: sized(product.images[0], 480) });
    cart.add({ product, size: chosenSize, color: chosenColor });
    setFlying(false);
    setAdded(true);
    toast.success(t('product.added'), {
      description: `${product.name} · ${sizeText(chosenSize)}`,
      action: { label: t('product.viewBag'), onClick: () => navigate('/cart') },
    });
  };

  const bagButton = added ? (
    <Button as={Link} to="/cart" size="lg" fullWidth variant="gold">
      {t('product.goToBag')} <ArrowRight className="size-4" />
    </Button>
  ) : soldOut ? (
    <Button size="lg" fullWidth variant="secondary" onClick={() => setNotifySize(null)}>
      <BellRing className="size-4" />
      {t('product.notifyBack')}
    </Button>
  ) : (
    <Button size="lg" fullWidth onClick={addToBag} aria-busy={flying || undefined}>
      <ShoppingBag className="size-4" />
      {flying ? t('product.adding') : t('product.addToBag')}
    </Button>
  );

  return (
    <>
      <ProductSeo product={product} />
      <Container className="pt-4 pb-16 lg:pt-8 lg:pb-24">
        <nav aria-label={t('product.breadcrumb')} className="mb-4 hidden lg:mb-6 lg:block">
          <ol className="flex items-center gap-1.5 text-[11px] tracking-[0.18em] text-muted uppercase">
            <li>
              <Link to="/" className="hover:text-ink">
                {t('product.home')}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3" />
            </li>
            <li>
              <Link to={`/collections/${product.category}`} className="hover:text-ink">
                {product.categoryLabel}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3" />
            </li>
            <li aria-current="page" className="truncate text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14 xl:gap-20">
          <ProductGallery
            images={product.images}
            name={product.name}
            badge={badgeText(product.badge ?? (product.isNew ? 'New' : null))}
          />

          {/* Details: sticky beside the photos on desktop. */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Link
              to={`/collections/${product.category}`}
              className="text-[11px] tracking-[0.28em] text-gold-dark uppercase hover:underline"
            >
              {product.categoryLabel}
            </Link>
            <h1 className="mt-3 font-serif text-4xl leading-[1.05] font-light text-ink lg:text-5xl">
              {product.name}
            </h1>

            {product.reviewCount > 0 && (
              <a href="#reviews" className="group mt-4 inline-flex items-center gap-2.5 text-sm">
                <Stars value={product.rating} />
                <span className="font-medium text-ink">{product.rating.toFixed(1)}</span>
                <span className="text-muted underline-offset-4 group-hover:underline">
                  {t('product.reviews', { count: product.reviewCount })}
                </span>
              </a>
            )}

            <div className="mt-6 border-y border-line py-5">
              <Price price={product.price} mrp={product.mrp} size="lg" />
              <p className="mt-1 text-xs text-muted">{t('product.taxes')}</p>
              <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-ink">
                <Clock className="size-4 text-gold-dark" />
                {t('product.shipsIn', { count: DISPATCH_HOURS })}
              </p>
            </div>

            {product.colors.length > 0 && (
              <div className="mt-6">
                <ColorSwatches options={product.colors} value={chosenColor} onChange={setColor} />
              </div>
            )}

            <m.div id="size-picker" animate={shake} className="mt-7 scroll-mt-40">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs text-muted">
                  {t('product.size')}{' '}
                  <span className="font-medium text-ink">
                    {chosenSize ? sizeText(chosenSize) : t('product.select')}
                  </span>
                </p>
                {product.sizeChart && (
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-gold-dark underline underline-offset-4"
                  >
                    <Ruler className="size-3.5" />
                    {t('product.sizeChart')}
                  </button>
                )}
              </div>
              <SizeSelector
                options={product.sizeOptions}
                value={chosenSize}
                onChange={(value) => {
                  setSize(value);
                  setSizeError(false);
                  setAdded(false);
                }}
                onUnavailable={setNotifySize}
              />
              {!soldOut && product.sizeOptions.some((o) => !o.available) && (
                <p className="mt-3 text-xs text-muted">
                  {t('product.sizeSoldOut')}{' '}
                  <button
                    type="button"
                    onClick={() => setNotifySize(null)}
                    className="font-medium text-gold-dark underline underline-offset-4"
                  >
                    {t('product.getNotified')}
                  </button>
                </p>
              )}
              {sizeError && (
                <p role="alert" className="mt-3 text-sm text-danger">
                  {t('product.pickSize')}
                </p>
              )}
              {product.model && (
                <p className="mt-3 text-xs text-muted">
                  {t('product.model', { height: product.model.height, size: product.model.size })}
                </p>
              )}
            </m.div>

            {/* Desktop actions (phones use the bar fixed to the bottom). */}
            <div ref={setActionsEl} className="mt-8 hidden gap-3 lg:flex">
              <div className="flex-1">{bagButton}</div>
              <Button
                variant="outline"
                size="lg"
                onClick={toggleSaved}
                aria-pressed={saved}
                className="px-5"
              >
                <Heart className={cn('size-4', saved && 'fill-rose text-rose')} />
                {saved ? t('product.saved') : t('product.wishlist')}
              </Button>
            </div>

            <ul className="mt-8 grid grid-cols-3 gap-2 text-center">
              {promises(t).map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex flex-col items-center gap-2 bg-cream-dark/60 px-2 py-4 text-[11px] leading-tight text-ink"
                >
                  <Icon className="size-5 text-gold-dark" />
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <DeliveryCheck />
            </div>

            <div className="mt-6">
              <Accordion title={t('product.description')} defaultOpen>
                <p>{product.description}</p>
              </Accordion>
              <Accordion title={t('product.specifications')} defaultOpen>
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">
                  {Object.entries(product.specs).map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="font-medium text-ink">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                  <dt className="font-medium text-ink">SKU</dt>
                  <dd>{product.sku}</dd>
                </dl>
              </Accordion>
              {product.sizeChart && (
                <Accordion title={t('product.sizeFit')}>
                  {product.model && (
                    <p>
                      {t('product.model', {
                        height: product.model.height,
                        size: product.model.size,
                      })}
                    </p>
                  )}
                  {product.sizeChart.note && <p>{product.sizeChart.note}</p>}
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="mt-3 font-medium text-gold-dark underline underline-offset-4"
                  >
                    {t('product.viewChart')}
                  </button>
                </Accordion>
              )}
              <Accordion title={t('product.shippingReturns')}>
                {t('product.shippingText', {
                  freeMin: formatPrice(FREE_SHIPPING_MIN),
                  hours: DISPATCH_HOURS,
                  days: DELIVERY_DAYS,
                  returnDays: RETURN_DAYS,
                })}
                {COD_ENABLED && <> {t('product.codText')}</>}
              </Accordion>
            </div>
          </div>
        </div>
      </Container>

      <ProductReviews product={product} />

      {related.length > 0 && (
        <section className="border-t border-line bg-white py-16 lg:py-24">
          <Container>
            <Reveal className="mb-10 lg:mb-14">
              <p className="mb-3 flex items-center gap-3 text-[11px] font-medium tracking-[0.28em] text-gold-dark uppercase">
                <span aria-hidden="true" className="h-px w-8 bg-gold" />
                {t('product.relatedEyebrow')}
              </p>
              <h2 className="text-4xl font-light text-ink lg:text-5xl">
                <Emphasis text={t('product.relatedTitle')} />
              </h2>
            </Reveal>
            <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
              {related.map((item, index) => (
                <Reveal
                  as="li"
                  key={item.slug}
                  delay={(index % 4) * 0.06}
                  className="w-[44vw] max-w-60 shrink-0 snap-start lg:w-auto lg:max-w-none"
                >
                  <ProductCard
                    product={item}
                    wishlisted={wishlist.has(item.slug)}
                    onToggleWishlist={wishlist.toggle}
                  />
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <StickyBuyBar
        target={actionsEl}
        product={product}
        chosenSize={chosenSize}
        action={
          added ? (
            <Button as={Link} to="/cart" fullWidth variant="gold">
              {t('product.goToBag')} <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button fullWidth onClick={addToBag} disabled={soldOut}>
              <ShoppingBag className="size-4" />
              {soldOut
                ? t('product.soldOut')
                : flying
                  ? t('product.adding')
                  : t('product.addToBag')}
            </Button>
          )
        }
      />

      {/* Phones: actions fixed to the bottom (replaces the tab bar on this page). */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-line bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <Button
          variant="outline"
          size="lg"
          onClick={toggleSaved}
          aria-pressed={saved}
          aria-label={saved ? t('product.removeWish') : t('product.addWish')}
          className="px-4"
        >
          <Heart className={cn('size-5', saved && 'fill-rose text-rose')} />
        </Button>
        <div className="flex-1">{bagButton}</div>
      </div>

      <SizeGuide
        open={sizeGuideOpen}
        onOpenChange={setSizeGuideOpen}
        chart={product.sizeChart}
        model={product.model}
      />
      <NotifyMeModal
        product={product}
        size={notifySize ?? undefined}
        open={notifySize !== undefined}
        onOpenChange={(open) => !open && setNotifySize(undefined)}
      />
    </>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  return <ProductView key={slug} slug={slug} />;
}
