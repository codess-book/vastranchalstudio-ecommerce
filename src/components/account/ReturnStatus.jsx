import { Ban, Check, RotateCcw, Undo2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { SectionCard } from '@/components/account/OrderBits';
import { REFUND_DAYS } from '@/config/commerce';
import { useWithdrawReturn } from '@/features/checkout/checkoutApi';
import { RETURN_STEPS } from '@/features/checkout/orderStatus';
import { apiErrorText } from '@/i18n';
import { sizeLine } from '@/i18n/words';
import { cn } from '@/utils/cn';
import { formatDate, formatPrice } from '@/utils/format';

/** The four steps of one return, with the current one ringed. */
function Steps({ ret }) {
  const { t } = useTranslation('orders');
  const reached = RETURN_STEPS.indexOf(ret.status);
  return (
    <>
      <ol className="mt-4 flex">
        {RETURN_STEPS.map((step, index) => (
          <li
            key={step}
            className="flex flex-1 flex-col items-start gap-2 last:flex-none sm:pr-2 sm:last:flex-1"
          >
            <span className="flex w-full items-center">
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full text-[10px]',
                  index < reached && 'bg-gold text-white',
                  index === reached &&
                    (step === 'completed'
                      ? 'bg-gold text-white'
                      : 'bg-primary text-gold ring-4 ring-gold/25'),
                  index > reached && 'border-2 border-line bg-white',
                )}
              >
                {index < reached || (index === reached && step === 'completed') ? (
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
              {t(`returns.steps.${step}`)}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-muted sm:hidden">
        {t('returns.stepOf', { n: reached + 1, total: RETURN_STEPS.length })} ·{' '}
        <span className="font-medium text-ink">{t(`returns.steps.${ret.status}`)}</span>
      </p>
    </>
  );
}

/** What the shopper should know right now about this return. */
function Note({ ret }) {
  const { t } = useTranslation('orders');
  const to =
    ret.refundTo === 'upi' ? t('returns.toUpi', { upi: ret.upi }) : t('returns.toOriginal');
  const amount = formatPrice(ret.refundAmount);
  let text;
  switch (ret.status) {
    case 'requested':
      text = t('returns.note.requested');
      break;
    case 'pickup_scheduled':
      text = t('returns.note.pickup_scheduled');
      break;
    case 'picked_up':
      text = t('returns.note.picked_up', { amount, to });
      break;
    case 'completed':
      text =
        ret.refund?.status === 'processed'
          ? ret.refundTo === 'upi'
            ? t('returns.note.refundedUpi', {
                amount,
                to,
                reference: ret.refund.reference ?? '',
              })
            : t('returns.note.refunded', { amount, to, days: REFUND_DAYS })
          : t('returns.note.refunding', { amount, to, days: REFUND_DAYS });
      break;
    case 'rejected':
      text = [
        t('returns.note.rejected', {
          why: t(`returns.rejectReasons.${ret.rejection?.reason ?? 'other'}`),
        }),
        ret.rejection?.message,
      ]
        .filter(Boolean)
        .join(' ');
      break;
    default:
      text = t('returns.note.cancelled');
  }
  return <p className="mt-4 bg-cream px-4 py-3 text-xs leading-relaxed text-muted">{text}</p>;
}

function ReturnRow({ ret }) {
  const { t } = useTranslation('orders');
  const withdraw = useWithdrawReturn();
  const closed = ret.status === 'rejected' || ret.status === 'cancelled';
  const StatusIcon = ret.status === 'rejected' ? Ban : Undo2;

  return (
    <li className="py-5 first:pt-0 last:pb-0">
      <div className="flex gap-3 text-sm">
        <img src={ret.image} alt="" className="aspect-[3/4] w-12 shrink-0 object-cover" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-ink">{ret.name}</p>
            <p className="text-xs text-muted">
              {t('returns.ref', { number: ret.number })} · {formatDate(ret.createdAt)}
            </p>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            {sizeLine(ret.size)} · {t('line.qty', { count: ret.quantity })} ·{' '}
            {t(`returns.reasons.${ret.reason}`)}
          </p>
          {closed && (
            <p
              className={cn(
                'mt-2 inline-flex items-center gap-1.5 text-xs font-medium',
                ret.status === 'rejected' ? 'text-danger' : 'text-muted',
              )}
            >
              <StatusIcon className="size-3.5" /> {t(`returns.steps.${ret.status}`)}
            </p>
          )}
        </div>
      </div>
      {!closed && <Steps ret={ret} />}
      <Note ret={ret} />
      {ret.canWithdraw && (
        <div className="mt-3">
          <button
            type="button"
            disabled={withdraw.isPending}
            onClick={() =>
              withdraw.mutate(ret.number, {
                onSuccess: () => toast.success(t('returns.withdrawn')),
                onError: (error) => toast.error(apiErrorText(error)),
              })
            }
            className="text-xs font-medium tracking-[0.12em] text-muted uppercase underline-offset-4 hover:text-danger hover:underline disabled:opacity-50"
          >
            {t('returns.withdraw')}
          </button>
        </div>
      )}
    </li>
  );
}

/** Every return of this order, newest first, on the order page. */
export function ReturnStatus({ order }) {
  const { t } = useTranslation('orders');
  const list = [...order.returns].reverse();
  return (
    <SectionCard title={t('returns.title', { count: list.length })}>
      <ul className="divide-y divide-line">
        {list.map((ret) => (
          <ReturnRow key={ret.number} ret={ret} />
        ))}
      </ul>
    </SectionCard>
  );
}
