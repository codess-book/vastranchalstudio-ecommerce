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

/** Days left to ask for a return (0 when the window has closed), from the server. */
export { RETURN_DAYS } from '@/config/commerce';
export const returnDaysLeft = (order) =>
  order.returnWindow?.open ? order.returnWindow.daysLeft : 0;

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

/**
 * Why a shopper sends something back (codes as the server keeps them; words
 * in orders:returns.reasons). Some need a photo as proof.
 */
export const RETURN_REASONS = [
  { value: 'size-small' },
  { value: 'size-large' },
  { value: 'not-as-pictured' },
  { value: 'quality' },
  { value: 'damaged', needsPhoto: true },
  { value: 'wrong-item', needsPhoto: true },
  { value: 'changed-mind' },
];

/** The steps of a return on the order page (words in orders:returns.steps). */
export const RETURN_STEPS = ['requested', 'pickup_scheduled', 'picked_up', 'completed'];
