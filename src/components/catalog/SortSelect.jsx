import { Check, ChevronDown } from 'lucide-react';
import { useId } from 'react';
import { SORT_OPTIONS } from '@/features/catalog/filters';
import { cn } from '@/utils/cn';

/** Desktop: a native select (keyboard and screen-reader friendly). */
export function SortSelect({ value, onChange, options = SORT_OPTIONS }) {
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-xs tracking-[0.15em] text-muted uppercase">
        Sort by
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 cursor-pointer appearance-none rounded-full border border-line bg-white pr-9 pl-4 text-sm text-ink transition-colors hover:border-primary focus:border-primary focus:outline-none"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
}

/** Mobile: the options as a tappable list inside a bottom sheet. */
export function SortList({ value, onChange, options = SORT_OPTIONS }) {
  return (
    <ul role="listbox" aria-label="Sort by" className="py-2">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <li key={option.value}>
            <button
              type="button"
              role="option"
              aria-selected={selected}
              onClick={() => onChange(option.value)}
              className={cn(
                'flex w-full items-center justify-between px-5 py-3.5 text-left text-sm',
                selected ? 'font-medium text-primary' : 'text-ink',
              )}
            >
              {option.label}
              {selected && <Check className="size-4 text-gold-dark" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
