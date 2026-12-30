import i18n from '@/i18n';
import { prefetchAddresses } from './addresses';

/*
 * Checkout's next step, fetched while the shopper is still on the step
 * before it. Without this, a tap on "Place order" waited for the address
 * page's code, then for the saved addresses, then for the form's words, one
 * after another: seconds on a phone. Each import and fetch is done once;
 * later calls reuse it.
 */

/** From the bag: the address page's code, its words and the saved addresses. */
export function warmAddressStep(userId) {
  import('@/pages/checkout/AddressPage').catch(() => {});
  i18n.loadNamespaces(['orders', 'account']).catch(() => {});
  if (userId) prefetchAddresses(userId);
}

/** From the address page: the payment page's code. */
export function warmPaymentStep() {
  import('@/pages/checkout/PaymentPage').catch(() => {});
}
