import { CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatPrice } from '@/utils/format';

/**
 * DEVELOPMENT STAND-IN for the Razorpay Checkout popup, so the success and
 * failure paths can be designed before the payments backend exists.
 * Replaced by `new window.Razorpay(options).open()` in the checkout step.
 */
export function DemoPaymentModal({ open, amount, method, onSuccess, onFailure, onCancel }) {
  return (
    <Modal
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title="Test payment"
      description="Razorpay's secure payment window opens here once the backend is connected."
    >
      <div className="flex items-center gap-4 border border-line bg-cream p-4">
        <span className="flex size-11 items-center justify-center rounded-full bg-primary text-champagne">
          <CreditCard className="size-5" />
        </span>
        <div>
          <p className="text-xs text-muted">Amount · {method}</p>
          <p className="text-xl font-semibold text-ink">{formatPrice(amount)}</p>
        </div>
      </div>
      <div className="mt-6 grid gap-3">
        <Button onClick={onSuccess}>Simulate successful payment</Button>
        <Button variant="outline" onClick={onFailure}>
          Simulate failed payment
        </Button>
      </div>
    </Modal>
  );
}
