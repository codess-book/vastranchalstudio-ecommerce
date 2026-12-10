/**
 * How each order status is shown, and the tracking timeline built from it.
 * The real API returns the event history (with times) from the courier;
 * until then the demo fills in plausible times.
 */

export const STATUS = {
  confirmed: { label: 'Confirmed', tone: 'gold' },
  packed: { label: 'Packed', tone: 'gold' },
  shipped: { label: 'Shipped', tone: 'gold' },
  out_for_delivery: { label: 'Out for delivery', tone: 'gold' },
  delivered: { label: 'Delivered', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

export const PAYMENT_LABELS = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Net banking',
  wallet: 'Wallet',
  cod: 'Cash on Delivery',
};

const STEPS = [
  { key: 'placed', label: 'Order placed', note: 'We have received your order.', after: 0 },
  {
    key: 'confirmed',
    label: 'Confirmed',
    note: 'Payment checked and order confirmed.',
    after: 0.004,
  },
  { key: 'packed', label: 'Packed', note: 'Quality-checked and packed with care.', after: 0.8 },
  { key: 'shipped', label: 'Shipped', note: 'Handed over to our courier partner.', after: 1.5 },
  { key: 'out_for_delivery', label: 'Out for delivery', note: 'Arriving today.', after: 3.6 },
  { key: 'delivered', label: 'Delivered', note: 'Enjoy your new piece!', after: 4 },
];
const ORDER = STEPS.map((step) => step.key);

/** "In progress" = not delivered and not cancelled. */
export const isActive = (order) => !['delivered', 'cancelled'].includes(order.status);

export const ORDER_FILTERS = [
  { value: 'all', label: 'All', test: () => true },
  { value: 'active', label: 'In progress', test: isActive },
  { value: 'delivered', label: 'Delivered', test: (o) => o.status === 'delivered' },
  { value: 'cancelled', label: 'Cancelled', test: (o) => o.status === 'cancelled' },
];

/** Steps with state 'done' | 'current' | 'upcoming' and a time when known. */
export function orderTimeline(order) {
  const placed = new Date(order.createdAt).getTime();
  const at = (days) => new Date(placed + days * 86_400_000).toISOString();

  if (order.status === 'cancelled') {
    return [
      { ...STEPS[0], state: 'done', time: order.createdAt },
      {
        key: 'cancelled',
        label: 'Cancelled',
        note: order.cancelReason ? `Reason: ${order.cancelReason}` : 'This order was cancelled.',
        state: 'current',
        time: order.cancelledAt,
      },
    ];
  }

  const reached = ORDER.indexOf(order.status);
  return STEPS.map((step, index) => ({
    ...step,
    state: index < reached ? 'done' : index === reached ? 'current' : 'upcoming',
    time:
      index > reached
        ? null
        : step.key === 'delivered' && order.deliveredAt
          ? order.deliveredAt
          : at(step.after),
  }));
}

/** Days left to request a return or exchange (0 when the window has closed). */
export { RETURN_DAYS } from '@/config/commerce';
import { RETURN_DAYS } from '@/config/commerce';
export function returnDaysLeft(order) {
  if (order.status !== 'delivered' || !order.deliveredAt) return 0;
  const elapsed = (Date.now() - new Date(order.deliveredAt).getTime()) / 86_400_000;
  return Math.max(0, Math.ceil(RETURN_DAYS - elapsed));
}

/** One-line headline for an order card. */
export function orderHeadline(order, day) {
  switch (order.status) {
    case 'delivered':
      return `Delivered on ${day(order.deliveredAt)}`;
    case 'cancelled':
      return `Cancelled on ${day(order.cancelledAt)}`;
    case 'out_for_delivery':
      return 'Out for delivery: arriving today';
    default:
      return `Arriving by ${day(order.estimatedDelivery.to)}`;
  }
}

/** Why a shopper sends something back. Some need photos as proof. */
export const RETURN_REASONS = [
  { value: 'size-small', label: 'Too small' },
  { value: 'size-large', label: 'Too large' },
  { value: 'not-as-pictured', label: 'Looks different from the photos' },
  { value: 'quality', label: 'Not happy with the quality' },
  { value: 'damaged', label: 'Arrived damaged or defective', needsPhoto: true },
  { value: 'wrong-item', label: 'Received the wrong item', needsPhoto: true },
  { value: 'changed-mind', label: 'Changed my mind' },
];

export const RETURN_STEPS = [
  { key: 'requested', label: 'Request received' },
  { key: 'pickup_scheduled', label: 'Pickup scheduled' },
  { key: 'picked_up', label: 'Picked up' },
  { key: 'quality_check', label: 'Quality check' },
  { key: 'completed', label: 'Refund / exchange done' },
];
