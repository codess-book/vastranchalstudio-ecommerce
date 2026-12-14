import { Star } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';

/** Read-only stars, e.g. 4.3 -> four full, one partly filled. */
export function Stars({ value, size = 'size-4', className }) {
  const { t } = useTranslation();
  return (
    <span
      className={cn('inline-flex items-center gap-0.5', className)}
      role="img"
      aria-label={t('ui.stars', { value })}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, value - (n - 1)));
        return (
          <span key={n} className={cn('relative inline-block', size)}>
            <Star className={cn('absolute inset-0 text-line', size)} fill="currentColor" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={cn('max-w-none text-gold', size)} fill="currentColor" />
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Star picker for the review form (radio group: arrow keys work). */
export function StarInput({ value, onChange, invalid }) {
  const { t } = useTranslation();
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div
        role="radiogroup"
        aria-label={t('ui.yourRating')}
        aria-invalid={invalid || undefined}
        className="flex"
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer p-0.5" onMouseEnter={() => setHover(n)}>
            <input
              type="radio"
              name="rating"
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="peer sr-only"
            />
            <span className="sr-only">{t('ui.star', { count: n })}</span>
            <Star
              aria-hidden="true"
              fill="currentColor"
              className={cn(
                'size-8 rounded-sm transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-gold',
                n <= shown ? 'text-gold' : 'text-line',
              )}
            />
          </label>
        ))}
      </div>
      <span className="text-sm text-muted">{shown > 0 && t(`ui.rating.${shown}`)}</span>
    </div>
  );
}
