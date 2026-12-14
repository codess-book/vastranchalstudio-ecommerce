import { Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { sizeText } from '@/i18n/words';
import { cn } from '@/utils/cn';

/**
 * options: [{ value: 'M', available: true }]
 * Out-of-stock sizes stay visible (crossed out) so shoppers know they exist.
 * With `onUnavailable`, tapping one asks to be notified when it's back.
 */
export function SizeSelector({ options, value, onChange, onUnavailable, label }) {
  const { t } = useTranslation();
  return (
    <div
      role="radiogroup"
      aria-label={label ?? t('ui.selectSize')}
      className="flex flex-wrap gap-2.5"
    >
      {options.map((option) => {
        const selected = option.value === value;
        const soldOut = !option.available;
        const notifiable = soldOut && Boolean(onUnavailable);
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={
              soldOut
                ? t(notifiable ? 'ui.sizeOutNotify' : 'ui.sizeOut', {
                    size: sizeText(option.value),
                  })
                : sizeText(option.value)
            }
            disabled={soldOut && !notifiable}
            aria-disabled={(soldOut && !notifiable) || undefined}
            onClick={() => (soldOut ? onUnavailable?.(option.value) : onChange(option.value))}
            className={cn(
              'relative flex h-11 min-w-12 items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors',
              selected
                ? 'border-primary bg-primary text-white'
                : 'border-line bg-white text-ink hover:border-primary',
              soldOut && 'text-muted/50 line-through',
              soldOut && !notifiable && 'cursor-not-allowed hover:border-line',
              notifiable && 'border-dashed hover:border-gold hover:text-muted',
            )}
          >
            {sizeText(option.value)}
            {notifiable && (
              <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full border border-line bg-white text-gold-dark">
                <Bell className="size-3" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
