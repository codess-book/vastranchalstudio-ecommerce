import { useTranslation } from 'react-i18next';
import { colorName } from '@/i18n/words';
import { cn } from '@/utils/cn';

/** options: [{ name: 'Maroon', hex: '#7b1e2b' }] */
export function ColorSwatches({ options, value, onChange, label }) {
  const { t } = useTranslation();
  const selected = options.find((option) => option.name === value);

  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-xs text-muted">
        {t('ui.colour')}{' '}
        <span className="font-medium text-ink">{selected ? colorName(selected.name) : '-'}</span>
      </p>
      <div
        role="radiogroup"
        aria-label={label ?? t('ui.selectColour')}
        className="flex flex-wrap gap-2.5"
      >
        {options.map((option) => {
          const isSelected = option.name === value;
          return (
            <button
              key={option.name}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={colorName(option.name)}
              title={colorName(option.name)}
              onClick={() => onChange(option.name)}
              className={cn(
                'size-9 rounded-full border-2 p-0.5 transition-colors',
                isSelected ? 'border-primary' : 'border-transparent hover:border-line',
              )}
            >
              <span
                className="block size-full rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: option.hex }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
