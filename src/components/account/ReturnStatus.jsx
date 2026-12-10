import { Check, RotateCcw } from 'lucide-react';
import { SectionCard } from '@/components/account/OrderBits';
import { REFUND_DAYS } from '@/config/commerce';
import { RETURN_REASONS, RETURN_STEPS } from '@/features/checkout/orderStatus';
import { cn } from '@/utils/cn';
import { formatDate, formatPrice } from '@/utils/format';

/** Progress of a return / exchange request, shown on the order page. */
export function ReturnStatus({ order }) {
  const request = order.returnRequest;
  const reached = RETURN_STEPS.findIndex((step) => step.key === request.status);
  const lines = new Map(order.items.map((line) => [line.id, line]));

  return (
    <SectionCard
      title="Return / exchange"
      action={<span className="text-xs text-muted">Ref #{request.id}</span>}
    >
      <ol className="flex">
        {RETURN_STEPS.map((step, index) => (
          <li
            key={step.key}
            className="flex flex-1 flex-col items-start gap-2 last:flex-none sm:pr-2 sm:last:flex-1"
          >
            <span className="flex w-full items-center">
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full text-[10px]',
                  index < reached && 'bg-gold text-white',
                  index === reached && 'bg-primary text-gold ring-4 ring-gold/25',
                  index > reached && 'border-2 border-line bg-white',
                )}
              >
                {index < reached ? (
                  <Check className="size-3" strokeWidth={3} />
                ) : index === reached ? (
                  <RotateCcw className="size-3" />
                ) : null}
              </span>
              {index < RETURN_STEPS.length - 1 && (
                <span className={cn('h-0.5 flex-1', index < reached ? 'bg-gold' : 'bg-line')} />
              )}
            </span>
            <span
              className={cn(
                'hidden text-xs sm:block',
                index <= reached ? 'font-medium text-ink' : 'text-muted',
              )}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-muted sm:hidden">
        Step {reached + 1} of {RETURN_STEPS.length} ·{' '}
        <span className="font-medium text-ink">{RETURN_STEPS[reached]?.label}</span>
        {RETURN_STEPS[reached + 1] && ` · next: ${RETURN_STEPS[reached + 1].label.toLowerCase()}`}
      </p>

      <ul className="mt-6 space-y-3 border-t border-line pt-5">
        {request.items.map((item) => {
          const line = lines.get(item.lineId);
          const reason = RETURN_REASONS.find((r) => r.value === item.reason)?.label;
          return (
            <li key={item.lineId} className="flex gap-3 text-sm">
              <img src={line.image} alt="" className="aspect-[3/4] w-12 shrink-0 object-cover" />
              <div>
                <p className="text-ink">{line.name}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {item.action === 'exchange'
                    ? `Exchange size ${line.size} → ${item.exchangeSize}`
                    : `Return × ${item.quantity}`}{' '}
                  · {reason}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 bg-cream px-4 py-3 text-xs leading-relaxed text-muted">
        Requested on {formatDate(request.createdAt)}. We&apos;ll WhatsApp you to confirm the pickup
        slot.
        {request.refundAmount > 0 &&
          ` Refund of ${formatPrice(request.refundAmount)} ${
            request.refundTo === 'original'
              ? 'to your original payment method'
              : `to ${request.refundTo}`
          } within ${REFUND_DAYS} working days after the quality check.`}
      </p>
    </SectionCard>
  );
}
