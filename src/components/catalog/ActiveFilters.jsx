import { X } from 'lucide-react';
import { DISCOUNT_OPTIONS, PRICE_RANGES } from '@/features/catalog/filters';

/** Removable chips for every applied filter, plus "Clear all". */
export function ActiveFilters({ filters, onChange, onClear }) {
  const chips = [
    ...filters.sizes.map((size) => ({
      key: `size-${size}`,
      label: `Size: ${size}`,
      remove: () => onChange({ sizes: filters.sizes.filter((s) => s !== size) }),
    })),
    ...filters.colors.map((color) => ({
      key: `color-${color}`,
      label: color,
      remove: () => onChange({ colors: filters.colors.filter((c) => c !== color) }),
    })),
    filters.price && {
      key: 'price',
      label: PRICE_RANGES.find((range) => range.value === filters.price)?.label,
      remove: () => onChange({ price: null }),
    },
    filters.discount && {
      key: 'discount',
      label: DISCOUNT_OPTIONS.find((option) => option.value === filters.discount)?.label,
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
          aria-label={`Remove filter ${chip.label}`}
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
        Clear all
      </button>
    </div>
  );
}
