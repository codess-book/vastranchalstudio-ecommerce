import { useState } from 'react';
import { toast } from 'sonner';
import { FormAlert } from '@/components/auth/FormAlert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useCancelOrder } from '@/features/checkout/checkoutApi';
import { cn } from '@/utils/cn';
import { formatPrice } from '@/utils/format';

const REASONS = [
  'Ordered by mistake',
  'Want to change size or colour',
  'Delivery is taking too long',
  'Found a better price elsewhere',
  'Changed my mind',
  'Other',
];

export function CancelOrderModal({ order, open, onOpenChange }) {
  const [reason, setReason] = useState('');
  const cancel = useCancelOrder();
  const paid = order.paymentStatus === 'paid';

  const confirm = () =>
    cancel.mutate(
      { id: order.id, reason },
      {
        onSuccess: () => {
          onOpenChange(false);
          toast.success(
            paid ? 'Order cancelled. Your refund has been initiated.' : 'Order cancelled.',
          );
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
      title="Cancel this order?"
      description={`Order #${order.id}`}
    >
      <fieldset>
        <legend className="mb-3 text-xs font-medium tracking-wide text-ink">
          Tell us why (it helps us improve)
        </legend>
        <div className="space-y-2">
          {REASONS.map((option) => (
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
              {option}
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mt-5 bg-cream px-4 py-3 text-xs leading-relaxed text-muted">
        {paid
          ? `${formatPrice(order.summary.total)} will be refunded to your original payment method within 5–7 business days.`
          : 'This was a Cash on Delivery order, so there is nothing to refund.'}
      </p>

      <FormAlert className="mt-4">{cancel.error?.message}</FormAlert>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Keep order
        </Button>
        <Button onClick={confirm} disabled={!reason} loading={cancel.isPending}>
          Cancel order
        </Button>
      </div>
    </Modal>
  );
}
