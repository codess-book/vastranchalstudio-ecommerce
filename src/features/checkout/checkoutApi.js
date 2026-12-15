import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { priceCart } from '@/features/cart/pricing';
import { PRODUCTS } from '@/features/catalog/mockCatalog';
import { createPersistentStore } from '@/lib/createPersistentStore';
import { returnDaysLeft } from './orderStatus';

/**
 * Orders. DEMO until the orders API exists (checkout step). The real flow:
 *   1. POST /orders { addressId, paymentMethod, couponCode }  -> server re-prices
 *      the cart, reserves stock and, for online payment, creates a Razorpay order.
 *   2. Online: the Razorpay popup collects the payment; the server confirms it
 *      by verifying the signature (and the webhook), never trusting the browser.
 *   3. COD: the order is confirmed straight away.
 * Status changes after that (packed, shipped...) come from the admin panel
 * and the courier (Shiprocket webhooks).
 */

export { COD_LIMIT } from '@/config/commerce';
import { COD_LIMIT } from '@/config/commerce';

const DAY = 86_400_000;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const orderStore = createPersistentStore('vs:orders', []);

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  error.isClientError = status < 500;
  throw error;
}

const orderNumber = (time = Date.now()) =>
  `VS${new Date(time).toISOString().slice(2, 10).replaceAll('-', '')}${Math.floor(
    1000 + Math.random() * 9000,
  )}`;

/**
 * POST /orders
 * -> { data: order }
 */
export async function placeOrder({ userId, items, summary, address, paymentMethod }) {
  await wait(900);
  if (paymentMethod === 'cod' && summary.total > COD_LIMIT) {
    fail(422, 'Cash on Delivery is available on orders up to ₹10,000.');
  }
  const now = Date.now();
  const order = {
    id: orderNumber(now),
    userId,
    createdAt: new Date(now).toISOString(),
    status: 'confirmed',
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
    items,
    summary,
    address,
    estimatedDelivery: {
      from: new Date(now + 3 * DAY).toISOString(),
      to: new Date(now + 6 * DAY).toISOString(),
    },
  };
  orderStore.set((orders) => [order, ...orders]);
  return { data: order };
}

/** GET /orders/:id -> { data: order } */
export async function fetchOrder(id) {
  await wait(200);
  const order = orderStore.get().find((o) => o.id === id);
  if (!order) fail(404, 'Order not found');
  return { data: order };
}

export function useOrder(id) {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: () => fetchOrder(id),
    select: (response) => response.data,
  });
}

/** Demo only: two past orders so a new account's order history isn't empty. */
function seedDemoOrders(userId, address) {
  const line = (slug, quantity = 1) => {
    const p = PRODUCTS.find((item) => item.slug === slug);
    const size = p.sizes[Math.min(1, p.sizes.length - 1)];
    const color = p.colors[0]?.name;
    return {
      id: `${p.slug}__${size}__${color}`,
      slug: p.slug,
      name: p.name,
      categoryLabel: p.categoryLabel,
      image: p.images[0],
      price: p.price,
      mrp: p.mrp,
      size,
      sizes: p.sizes,
      color,
      quantity,
    };
  };
  const make = ({ daysAgo, status, paymentMethod, items, ...rest }) => {
    const placed = Date.now() - daysAgo * DAY;
    return {
      id: orderNumber(placed),
      userId,
      demo: true,
      createdAt: new Date(placed).toISOString(),
      status,
      paymentMethod,
      paymentStatus: 'paid',
      items,
      summary: priceCart(items, null),
      address,
      estimatedDelivery: {
        from: new Date(placed + 3 * DAY).toISOString(),
        to: new Date(placed + 6 * DAY).toISOString(),
      },
      ...rest,
    };
  };
  return [
    make({
      daysAgo: 2,
      status: 'shipped',
      paymentMethod: 'upi',
      items: [line('block-print-kurta-set-ivory')],
      courier: { name: 'Delhivery', awb: '1490 2338 5521' },
    }),
    make({
      daysAgo: 5,
      status: 'delivered',
      paymentMethod: 'cod',
      deliveredAt: new Date(Date.now() - 1 * DAY).toISOString(),
      items: [line('tie-dye-chiffon-saree'), line('kanjivaram-silk-saree-plum')],
      courier: { name: 'Blue Dart', awb: '7731 0094 2216' },
    }),
    make({
      daysAgo: 34,
      status: 'delivered',
      paymentMethod: 'card',
      deliveredAt: new Date(Date.now() - 29 * DAY).toISOString(),
      items: [line('printed-georgette-saree')],
      courier: { name: 'Delhivery', awb: '1490 2210 0175' },
    }),
  ];
}

const DEMO_ADDRESS = {
  name: 'Ananya Sharma',
  phone: '9876543210',
  line1: '12, Rose Villa',
  line2: 'MG Road, Vijay Nagar',
  landmark: '',
  city: 'Indore',
  state: 'Madhya Pradesh',
  pincode: '452001',
  type: 'home',
};

/** GET /orders (the logged-in shopper's, newest first) -> { data: orders } */
export async function fetchOrders(user) {
  await wait(400);
  let orders = orderStore.get();
  // Sample order history, only in development: real shoppers never see made-up orders.
  if (import.meta.env.DEV && !orders.some((o) => o.userId === user.id && o.demo)) {
    const address = { ...DEMO_ADDRESS, name: user.name || DEMO_ADDRESS.name };
    if (user.phone) address.phone = user.phone;
    orderStore.set((all) => [...all, ...seedDemoOrders(user.id, address)]);
    orders = orderStore.get();
  }
  return {
    data: orders
      .filter((o) => o.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  };
}

export function useOrders(user) {
  return useQuery({
    queryKey: ['orders', 'list', user?.id],
    queryFn: () => fetchOrders(user),
    select: (response) => response.data,
    enabled: Boolean(user),
  });
}

/** Orders can be cancelled until they leave the warehouse. */
export const canCancel = (order) => ['confirmed', 'packed'].includes(order.status);

/** POST /orders/:id/cancel { reason } -> { data: order } */
export async function cancelOrder({ id, reason }) {
  await wait(800);
  const order = orderStore.get().find((o) => o.id === id);
  if (!order) fail(404, 'Order not found');
  if (!canCancel(order))
    fail(409, 'This order has already shipped and can no longer be cancelled.');
  const updated = {
    ...order,
    status: 'cancelled',
    cancelledAt: new Date().toISOString(),
    cancelReason: reason,
    paymentStatus: order.paymentStatus === 'paid' ? 'refund_initiated' : 'not_charged',
  };
  orderStore.set((orders) => orders.map((o) => (o.id === id ? updated : o)));
  return { data: updated };
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  });
}

/**
 * POST /orders/track { orderId, phone } -> { data: tracking }
 * Tracking without logging in. Both must match, and the reply leaves out the
 * full address, so an order number alone reveals nothing. (Rate-limited on
 * the server.)
 */
export async function trackOrder({ orderId, phone }) {
  await wait(700);
  const id = orderId.trim().toUpperCase().replace(/^#/, '');
  const order = orderStore.get().find((o) => o.id === id && o.address.phone === phone);
  // Same message whether the number or the phone is wrong.
  if (!order)
    fail(404, "We couldn't find an order with these details. Please check and try again.");
  const { address, ...rest } = order;
  return {
    data: {
      ...rest,
      shipTo: { name: address.name.split(' ')[0], city: address.city, pincode: address.pincode },
    },
  };
}

/**
 * POST /orders/:id/returns
 *   { items: [{ lineId, quantity, action: 'return'|'exchange', reason, exchangeSize }],
 *     comment, photos, refundUpi } -> { data: order }
 * Photos go to Cloudinary first (signed upload); the request stores their URLs.
 */
export async function requestReturn({ orderId, items, comment, photos, refundUpi }) {
  await wait(900);
  const order = orderStore.get().find((o) => o.id === orderId);
  if (!order) fail(404, 'Order not found');
  if (order.returnRequest) fail(409, 'A return request already exists for this order.');
  if (returnDaysLeft(order) <= 0) fail(422, 'The return window for this order has closed.');
  if (!items.length) fail(422, 'Choose at least one item to return or exchange.');

  const lines = new Map(order.items.map((line) => [line.id, line]));
  const refundAmount = items
    .filter((item) => item.action === 'return')
    .reduce((sum, item) => sum + lines.get(item.lineId).price * item.quantity, 0);

  const updated = {
    ...order,
    returnRequest: {
      id: `R${order.id.slice(2)}`,
      createdAt: new Date().toISOString(),
      status: 'requested',
      items,
      comment,
      photos,
      refundAmount,
      refundTo:
        refundAmount === 0 ? null : order.paymentMethod === 'cod' ? `UPI ${refundUpi}` : 'original',
    },
  };
  orderStore.set((orders) => orders.map((o) => (o.id === orderId ? updated : o)));
  return { data: updated };
}

export function useRequestReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: requestReturn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  });
}
