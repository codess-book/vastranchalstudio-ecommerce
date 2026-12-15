/**
 * How each order status is shown, and the tracking timeline built from the
 * order's history (each status change, with its time, from the server).
 * Words are in the orders text file: t(`orders:status.${status}`).
 */

export const STATUS = {
  pending_payment: { tone: 'gold' },
  placed: { tone: 'gold' },
  confirmed: { tone: 'gold' },
  packed: { tone: 'gold' },
  shipped: { tone: 'gold' },
  out_for_delivery: { tone: 'gold' },
  delivered: { tone: 'success' },
  cancelled: { tone: 'danger' },
  expired: { tone: 'danger' },
};

/** The steps an order goes through, in order. */
const STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

/** "In progress" = not delivered and not cancelled. */
export const isActive = (order) => !['delivered', 'cancelled', 'expired'].includes(order.status);

export const ORDER_FILTERS = [
  { value: 'all', test: () => true },
  { value: 'active', test: isActive },
  { value: 'delivered', test: (o) => o.status === 'delivered' },
  { value: 'cancelled', test: (o) => o.status === 'cancelled' },
];

/** When the order last reached `status`, from its history. */
const reachedAt = (order, status) =>
  [...(order.history ?? [])].reverse().find((h) => h.status === status)?.at ?? null;

/**
 * Steps with state 'done' | 'current' | 'upcoming' and a time when known.
 * Step words: t(`orders:timeline.${key}`) and t(`orders:timeline.${key}Note`).
 */
export function orderTimeline(order) {
  if (order.status === 'cancelled') {
    return [
      { key: 'placed', state: 'done', time: order.createdAt },
      {
        key: 'cancelled',
        reason: order.cancelReason,
        state: 'current',
        time: order.cancelledAt ?? reachedAt(order, 'cancelled'),
      },
    ];
  }

  const reached = STEPS.indexOf(order.status);
  return STEPS.map((key, index) => ({
    key,
    state: index < reached ? 'done' : index === reached ? 'current' : 'upcoming',
    time:
      index > reached
        ? null
        : key === 'placed'
          ? order.createdAt
          : key === 'delivered' && order.deliveredAt
            ? order.deliveredAt
            : reachedAt(order, key),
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

/** One-line headline for an order card, in the shopper's language. */
export function orderHeadline(order, day, t) {
  switch (order.status) {
    case 'delivered':
      return order.deliveredAt
        ? t('orders:headline.delivered', { day: day(order.deliveredAt) })
        : t('orders:status.delivered');
    case 'cancelled':
      return order.cancelledAt
        ? t('orders:headline.cancelled', { day: day(order.cancelledAt) })
        : t('orders:status.cancelled');
    case 'out_for_delivery':
      return t('orders:headline.outForDelivery');
    default:
      return order.estimatedDelivery?.to
        ? t('orders:headline.arriving', { day: day(order.estimatedDelivery.to) })
        : t(`orders:status.${order.status}`);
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
