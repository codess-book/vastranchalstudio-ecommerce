import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { discountLabel, priceLabel } from '@/features/catalog/filters';
import { colorName, sizeText } from '@/i18n/words';

/** Removable chips for every applied filter, plus "Clear all". */
export function ActiveFilters({ filters, onChange, onClear }) {
  const { t } = useTranslation('catalog');
  const chips = [
    ...filters.sizes.map((size) => ({
      key: `size-${size}`,
      label: t('listing.sizeChip', { size: sizeText(size) }),
      remove: () => onChange({ sizes: filters.sizes.filter((s) => s !== size) }),
    })),
    ...filters.colors.map((color) => ({
      key: `color-${color}`,
      label: colorName(color),
      remove: () => onChange({ colors: filters.colors.filter((c) => c !== color) }),
    })),
    filters.price && {
      key: 'price',
      label: priceLabel(t, filters.price),
      remove: () => onChange({ price: null }),
    },
    filters.discount && {
      key: 'discount',
      label: discountLabel(t, filters.discount),
      remove: () => onChange({ discount: null }),
    },
  ].filter(Boolean);

  if (chips.length === 0) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.remove}
          aria-label={t('listing.removeFilter', { label: chip.label })}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-white pr-2.5 pl-3.5 text-xs text-ink transition-colors hover:border-primary"
        >
          {chip.label}
          <X className="size-3.5 text-muted" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="ml-1 text-xs font-medium tracking-wide text-gold-dark underline-offset-4 hover:underline"
      >
        {t('listing.clearAll')}
      </button>
    </div>
  );
}
