import { Check } from 'lucide-react';
import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { orderTimeline } from '@/features/checkout/orderStatus';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

/** Vertical tracking timeline: done steps in gold, the current one pulses. */
export function OrderTimeline({ order }) {
  const { t } = useTranslation('orders');
  const steps = orderTimeline(order);
  const cancelled = order.status === 'cancelled';

  return (
    <ol>
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        const reachedNext = steps[index + 1] && steps[index + 1].state !== 'upcoming';
        return (
          <m.li
            key={step.key}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08 * index, duration: 0.35 }}
            className="relative flex gap-4 pb-7 last:pb-0"
          >
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-7 bottom-0 left-[13px] w-0.5',
                  reachedNext ? (cancelled ? 'bg-danger/40' : 'bg-gold') : 'bg-line',
                )}
              />
            )}
            <span
              className={cn(
                'relative z-10 grid size-7 shrink-0 place-items-center rounded-full',
                step.state === 'done' && 'bg-gold text-white',
                step.state === 'current' &&
                  (cancelled
                    ? 'bg-danger text-white'
                    : step.key === 'delivered'
                      ? 'bg-success text-white'
                      : 'bg-primary text-gold ring-4 ring-gold/25'),
                step.state === 'upcoming' && 'border-2 border-line bg-white',
              )}
            >
              {step.state === 'done' || (step.state === 'current' && step.key === 'delivered') ? (
                <Check className="size-3.5" strokeWidth={3} />
              ) : step.state === 'current' ? (
                cancelled ? (
                  <span className="text-xs font-bold">✕</span>
                ) : (
                  <span className="size-2 animate-pulse rounded-full bg-gold" />
                )
              ) : null}
            </span>
            <div className="min-w-0 pt-0.5">
              <p
                className={cn(
                  'text-sm font-medium',
                  step.state === 'upcoming' ? 'text-muted' : 'text-ink',
                )}
              >
                {t(`timeline.${step.key}`)}
              </p>
              {step.state !== 'upcoming' && (
                <p className="mt-0.5 text-xs text-muted">
                  {step.key === 'cancelled' && step.reason
                    ? t('timeline.cancelledReason', { reason: t(`cancel.reasons.${step.reason}`) })
                    : t(`timeline.${step.key}Note`)}
                  {step.time && <span className="text-ink/70"> · {formatDateTime(step.time)}</span>}
                </p>
              )}
            </div>
          </m.li>
        );
      })}
    </ol>
  );
}
