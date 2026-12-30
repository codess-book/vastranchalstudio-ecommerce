import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { BrandSeal } from '@/components/brand/BrandSeal';
import { Badge } from '@/components/ui/Badge';
import { Price } from '@/components/ui/Price';
import { prefetchProduct } from '@/features/catalog/useProduct';
import { badgeText, colorName } from '@/i18n/words';
import { flyHeart } from '@/lib/flyHeart';
import { cn } from '@/utils/cn';
import { responsive } from '@/utils/image';

/**
 * product: { slug, name, categoryLabel | category, images: [url, url?], price, mrp, badge?, colors? }
 * On desktop, hovering swaps to the second photo (usually the back view).
 */
export function ProductCard({ product, wishlisted = false, onToggleWishlist, priority = false }) {
  const { t } = useTranslation();
  const [front, back] = product.images;
  const href = `/products/${product.slug}`;
  // Fetch the product as soon as a finger or the mouse presses on the card.
  const warm = () => prefetchProduct(product.slug);

  return (
    <article className="group relative flex flex-col">
      <Link
        to={href}
        onPointerDown={warm}
        onFocus={warm}
        className="group/photo relative block aspect-[3/4] overflow-hidden bg-cream-dark transition-opacity active:opacity-85"
      >
        <img
          {...responsive(front, { width: 360, sizes: '(min-width: 1024px) 25vw, 50vw' })}
          alt={product.name}
          width={600}
          height={800}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={cn(
            'absolute inset-0 size-full object-cover transition-all duration-700 ease-out',
            'group-hover:scale-[1.03]',
            back && 'group-hover:opacity-0',
          )}
        />
        {back && (
          <img
            {...responsive(back, { width: 360, sizes: '(min-width: 1024px) 25vw, 50vw' })}
            alt=""
            aria-hidden="true"
            width={600}
            height={800}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full scale-[1.03] object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
          />
        )}
        <BrandSeal className="absolute top-[62%] left-1/2 -translate-x-1/2 -translate-y-1/2 max-sm:size-24" />
        {product.badge && (
          <Badge
            variant={product.badge === 'Sale' ? 'gold' : 'primary'}
            className="absolute top-3 left-3"
          >
            {badgeText(product.badge)}
          </Badge>
        )}
        {product.soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-white/85 py-2 text-center text-[11px] font-medium tracking-[0.18em] text-ink uppercase">
            {t('card.soldOut')}
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={(e) => {
          if (!wishlisted) flyHeart({ button: e.currentTarget, image: front });
          onToggleWishlist?.(product);
        }}
        aria-pressed={wishlisted}
        aria-label={wishlisted ? t('card.removeWish') : t('card.addWish')}
        className="absolute top-2.5 right-2.5 flex size-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-soft backdrop-blur-sm transition-transform hover:scale-110"
      >
        <Heart className={cn('size-4.5', wishlisted && 'fill-rose text-rose')} />
      </button>

      <div className="flex flex-col gap-1 pt-3">
        {(product.categoryLabel ?? product.category) && (
          <p className="text-[11px] tracking-[0.14em] text-muted uppercase">
            {product.categoryLabel ?? product.category}
          </p>
        )}
        <h3 className="font-sans text-sm font-normal tracking-normal text-ink">
          <Link to={href} onPointerDown={warm} className="line-clamp-1 hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <Price price={product.price} mrp={product.mrp} size="sm" />
        {product.colors?.length > 1 && (
          <ul className="mt-1 flex items-center gap-1.5" aria-label={t('card.colours')}>
            {product.colors.map((color) => (
              <li
                key={color.name}
                title={colorName(color.name)}
                className="size-3 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: color.hex }}
              >
                <span className="sr-only">{colorName(color.name)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <div className="aspect-[3/4] animate-pulse bg-cream-dark" />
      <div className="h-2.5 w-1/3 animate-pulse bg-cream-dark" />
      <div className="h-3.5 w-4/5 animate-pulse bg-cream-dark" />
      <div className="h-3.5 w-1/2 animate-pulse bg-cream-dark" />
    </div>
  );
}
