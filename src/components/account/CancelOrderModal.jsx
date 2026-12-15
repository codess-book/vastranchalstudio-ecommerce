import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { CANCEL_REASONS, useCancelOrder } from '@/features/checkout/checkoutApi';
import { apiErrorText } from '@/i18n';
import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';

export function CancelOrderModal({ order, open, onOpenChange }) {
  const { t } = useTranslation('orders');
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const cancel = useCancelOrder();
  const paid = order.paymentStatus === 'paid';

  const confirm = () =>
    cancel.mutate(
      { id: order.id, reason, note: note.trim() },
      {
        onSuccess: () => {
          onOpenChange(false);
          toast.success(t(paid ? 'cancel.doneRefund' : 'cancel.done'));
        },
      },
    );

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) cancel.reset();
      }}
      title={t('cancel.title')}
      description={t('cancel.order', { number: order.id })}
    >
      <fieldset>
        <legend className="mb-3 text-xs font-medium tracking-wide text-ink">
          {t('cancel.why')}
        </legend>
        <div className="space-y-2">
          {CANCEL_REASONS.map((option) => (
            <label
              key={option}
              className={cn(
                'flex cursor-pointer items-center gap-3 border px-4 py-3 text-sm transition-colors',
                reason === option
                  ? 'border-primary bg-cream/60'
                  : 'border-line hover:border-muted/60',
              )}
            >
              <input
                type="radio"
                name="cancel-reason"
                value={option}
                checked={reason === option}
                onChange={() => setReason(option)}
                className="size-4 accent-primary"
              />
              {t(`cancel.reasons.${option}`)}
            </label>
          ))}
        </div>
      </fieldset>

      {reason === 'other' && (
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value.slice(0, 300))}
          rows={3}
          placeholder={t('cancel.notePlaceholder')}
          aria-label={t('cancel.note')}
          className="mt-3 w-full resize-y border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-primary"
        />
      )}

      <p className="mt-5 bg-cream px-4 py-3 text-xs leading-relaxed text-muted">
        {paid
          ? t('cancel.refundNote', { amount: formatPrice(order.summary.total) })
          : t('cancel.codNote')}
      </p>

      <FormAlert className="mt-4">{cancel.error && apiErrorText(cancel.error)}</FormAlert>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          {t('cancel.keep')}
        </Button>
        <Button onClick={confirm} disabled={!reason} loading={cancel.isPending}>
          {t('cancel.confirm')}
        </Button>
      </div>
    </Modal>
  );
}
