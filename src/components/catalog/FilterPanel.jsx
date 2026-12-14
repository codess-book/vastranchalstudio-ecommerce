import { Check, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DISCOUNT_OPTIONS,
  discountLabel,
  PRICE_RANGES,
  priceLabel,
} from '@/features/catalog/filters';
import { colorName, sizeText } from '@/i18n/words';
import { cn } from '@/utils/cn';

function Section({ title, count, children }) {
  return (
    <details open className="group border-b border-line py-5 first:pt-0">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
        <span className="text-xs font-medium tracking-[0.2em] text-ink uppercase">
          {title}
          {count > 0 && <span className="ml-2 text-gold-dark">({count})</span>}
        </span>
        <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="pt-4">{children}</div>
    </details>
  );
}

function RadioList({ name, options, value, onChange, anyLabel }) {
  const all = [{ value: '', label: anyLabel }, ...options];
  return (
    <div role="radiogroup" className="flex flex-col gap-1">
      {all.map((option) => {
        const checked = (value ?? '') === option.value;
        return (
          <label
            key={option.value || 'any'}
            className="flex cursor-pointer items-center gap-3 rounded-sm py-1.5 text-sm text-ink"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => onChange(option.value || null)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                'flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-gold',
                checked ? 'border-primary' : 'border-muted/50',
              )}
            >
              {checked && <span className="size-2 rounded-full bg-primary" />}
            </span>
            <span className={cn(checked && 'font-medium')}>{option.label}</span>
          </label>
        );
      })}
    </div>
  );
}

const toggleIn = (list, value) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

/**
 * Size, colour, price and discount filters.
 * `facets` lists what exists in the collection (with counts);
 * `onChange(patch)` receives only the changed keys.
 */
export function FilterPanel({ facets, filters, onChange }) {
  const { t } = useTranslation('catalog');
  return (
    <div>
      {facets.sizes.length > 0 && (
        <Section title={t('listing.size')} count={filters.sizes.length}>
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map(({ value }) => {
              const active = filters.sizes.includes(value);
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ sizes: toggleIn(filters.sizes, value) })}
                  className={cn(
                    'h-9 min-w-11 rounded-full border px-3.5 text-xs font-medium transition-colors',
                    active
                      ? 'border-primary bg-primary text-cream'
                      : 'border-line bg-white text-ink hover:border-primary',
                  )}
                >
                  {sizeText(value)}
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {facets.colors.length > 0 && (
        <Section title={t('listing.colour')} count={filters.colors.length}>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1">
            {facets.colors.map(({ name, hex, count }) => {
              const active = filters.colors.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ colors: toggleIn(filters.colors, name) })}
                  className="flex items-center gap-2.5 rounded-sm py-1.5 text-left text-sm text-ink"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-5 shrink-0 items-center justify-center rounded-full ring-1 ring-black/10 ring-offset-2 transition-shadow',
                      active && 'ring-2 ring-primary',
                    )}
                    style={{ backgroundColor: hex }}
                  >
                    {active && <Check className="size-3 text-white mix-blend-difference" />}
                  </span>
                  <span className={cn('truncate', active && 'font-medium')}>{colorName(name)}</span>
                  <span className="ml-auto text-xs text-muted">{count}</span>
                </button>
              );
            })}
          </div>
        </Section>
      )}

      <Section title={t('listing.price')} count={filters.price ? 1 : 0}>
        <RadioList
          name="price"
          anyLabel={t('listing.anyPrice')}
          options={PRICE_RANGES.map(({ value }) => ({ value, label: priceLabel(t, value) }))}
          value={filters.price}
          onChange={(price) => onChange({ price })}
        />
      </Section>

      <Section title={t('listing.discount')} count={filters.discount ? 1 : 0}>
        <RadioList
          name="discount"
          anyLabel={t('listing.anyDiscount')}
          options={DISCOUNT_OPTIONS.map(({ value }) => ({ value, label: discountLabel(t, value) }))}
          value={filters.discount}
          onChange={(discount) => onChange({ discount })}
        />
      </Section>
    </div>
  );
}
