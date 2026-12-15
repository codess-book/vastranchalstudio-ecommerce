import { Check } from 'lucide-react';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';

const STEPS = ['bag', 'address', 'payment'];

/** Bag → Address → Payment progress, shown on the bag and checkout pages. */
export function CheckoutSteps({ current = 0 }) {
  const { t } = useTranslation('orders');
  return (
    <ol aria-label={t('steps.label')} className="flex items-center justify-center gap-3 sm:gap-4">
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <Fragment key={step}>
            {index > 0 && (
              <li
                aria-hidden="true"
                className={cn('h-px w-8 sm:w-16', done || active ? 'bg-gold' : 'bg-line')}
              />
            )}
            <li
              aria-current={active ? 'step' : undefined}
              className={cn(
                'flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] uppercase',
                active ? 'text-ink' : done ? 'text-gold-dark' : 'text-muted',
              )}
            >
              <span
                className={cn(
                  'flex size-6 items-center justify-center rounded-full border text-[10px] tracking-normal',
                  active && 'border-primary bg-primary text-cream',
                  done && 'border-gold bg-gold text-white',
                  !active && !done && 'border-line',
                )}
              >
                {done ? <Check className="size-3.5" /> : index + 1}
              </span>
              {t(`steps.${step}`)}
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
