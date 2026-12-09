import { Minus, Plus } from 'lucide-react';

export function QuantityStepper({ value, onChange, min = 1, max = 10 }) {
  return (
    <div className="inline-flex h-10 items-center border border-line bg-white">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="flex size-10 items-center justify-center text-ink hover:bg-cream-dark disabled:opacity-40"
      >
        <Minus className="size-3.5" />
      </button>
      <span aria-live="polite" className="w-9 text-center text-sm font-medium">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="flex size-10 items-center justify-center text-ink hover:bg-cream-dark disabled:opacity-40"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
