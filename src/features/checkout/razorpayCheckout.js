/**
 * Razorpay's own payment window (Standard Checkout). Card, UPI and bank
 * details are typed into Razorpay's page, never ours. The script is loaded
 * only when someone pays, from Razorpay's address.
 *
 * openRazorpay() resolves with Razorpay's answer { paymentId, gatewayOrderId,
 * signature }, which the server checks; it never decides by itself that a
 * payment worked. It rejects with:
 *   { code: 'PAYMENT_WINDOW_CLOSED', failed } the shopper closed the window
 *                                            (failed: Razorpay's last error)
 *   { code: 'PAYMENT_SCRIPT_FAILED' }        Razorpay could not be loaded
 */
const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
let loading = null;

function loadScript() {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(Object.assign(new Error('Razorpay did not load'), { code: 'PAYMENT_SCRIPT_FAILED' }));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** The window in the shop's colour (--color-primary). */
const THEME = '#2b201c';

export async function openRazorpay(checkout, { description } = {}) {
  await loadScript();
  return new Promise((resolve, reject) => {
    let failed = null;
    const rzp = new window.Razorpay({
      key: checkout.keyId,
      order_id: checkout.gatewayOrderId,
      amount: checkout.amount,
      currency: checkout.currency,
      name: 'Vastranchal Studio',
      description,
      prefill: checkout.prefill,
      notes: { order: checkout.orderNumber },
      theme: { color: THEME },
      retry: { enabled: true },
      handler: (answer) =>
        resolve({
          paymentId: answer.razorpay_payment_id,
          gatewayOrderId: answer.razorpay_order_id,
          signature: answer.razorpay_signature,
        }),
      modal: {
        confirm_close: true,
        ondismiss: () =>
          reject(
            Object.assign(new Error('Payment window closed'), {
              code: 'PAYMENT_WINDOW_CLOSED',
              failed,
            }),
          ),
      },
    });
    // A failed try keeps the window open for another; remember why.
    rzp.on('payment.failed', (event) => {
      failed = event?.error?.description ?? null;
    });
    rzp.open();
  });
}
