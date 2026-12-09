import { cn } from '@/utils/cn';

/**
 * options: [{ value: 'M', available: true }]
 * Out-of-stock sizes stay visible (crossed out) so shoppers know they exist.
 */
export function SizeSelector({ options, value, onChange, label = 'Select size' }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2.5">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.available ? option.value : `${option.value}, out of stock`}
            disabled={!option.available}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex h-11 min-w-12 items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors',
              selected
                ? 'border-primary bg-primary text-white'
                : 'border-line bg-white text-ink hover:border-primary',
              !option.available &&
                'cursor-not-allowed text-muted/50 line-through hover:border-line',
            )}
          >
            {option.value}
          </button>
        );
      })}
    </div>
  );
}
