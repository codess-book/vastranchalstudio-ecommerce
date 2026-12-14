import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { discountPercent, formatPrice } from '@/utils/format';

const sizes = {
  sm: { price: 'text-sm', mrp: 'text-xs', off: 'text-xs' },
  md: { price: 'text-base', mrp: 'text-sm', off: 'text-sm' },
  lg: { price: 'text-2xl', mrp: 'text-base', off: 'text-base' },
};

/** Selling price, crossed-out MRP and % off, e.g. ₹1,299 ₹2,499 48% OFF */
export function Price({ price, mrp, size = 'md', className }) {
  const { t } = useTranslation();
  const off = discountPercent(price, mrp);
  const s = sizes[size];

  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2', className)}>
      <span className={cn('font-semibold text-ink', s.price)}>{formatPrice(price)}</span>
      {off > 0 && (
        <>
          <span className={cn('text-muted line-through', s.mrp)}>
            <span className="sr-only">{t('price.original')}</span>
            {formatPrice(mrp)}
          </span>
          <span className={cn('font-semibold text-gold-dark', s.off)}>
            {t('price.off', { off })}
          </span>
        </>
      )}
    </p>
  );
}
