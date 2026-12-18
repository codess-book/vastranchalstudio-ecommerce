import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuth } from '@/features/auth/session';
import { apiClient } from '@/services/api/apiClient';

/**
 * Checkout and orders, on the shop API (/account/..., signed-in shoppers).
 *
 * The bag in the browser says only what was chosen. Every price, discount,
 * delivery charge and rule comes from the server:
 *   1. POST /account/checkout/quote  -> the bag priced as it will be charged.
 *   2. POST /account/orders with the total the shopper saw (expectedTotal)
 *      and an Idempotency-Key. If anything changed in between, the server
 *      refuses with PRICE_CHANGED / BAG_CHANGED and the fresh quote, so the
 *      shopper never pays an amount they did not see. A retry with the same
 *      key (lost connection, double tap) returns the same order.
 * Status changes after that (confirmed, packed, shipped...) come from the
 * admin panel and the courier.
 */

export const ORDERS_KEY = ['orders'];
const QUOTE_KEY = ['checkout', 'quote'];

/** Only what the server takes from a bag line. */
export const bagRequest = (items) =>
  items.map(({ slug, size, color, quantity }) => ({ slug, size, color: color || null, quantity }));

/**
 * The quote's totals in the shape the price blocks use (see cart/pricing.js),
 * plus the bag lines it priced.
 */
export function quoteSummary(quote) {
  const { totals, coupon, freeShippingMin } = quote;
  const afterCoupon = totals.subtotal - totals.couponDiscount;
  return {
    count: totals.count,
    mrp: totals.mrp,
    productDiscount: totals.mrp - totals.subtotal,
    subtotal: totals.subtotal,
    coupon,
    couponDiscount: totals.couponDiscount,
    couponShortfall: 0,
    shipping: totals.shipping,
    freeShippingShortfall: Math.max(0, freeShippingMin - afterCoupon),
    total: totals.total,
    savings: totals.savings,
  };
}

const fetchQuote = (items, couponCode) =>
  apiClient
    .post('/account/checkout/quote', {
      items: bagRequest(items),
      couponCode: couponCode || undefined,
    })
    .then((r) => r.data);

/**
 * The bag priced by the server, refreshed whenever the bag or coupon changes.
 * Off for guests (the bag then shows the prices saved with each line).
 */
export function useQuote(items, couponCode, { enabled = true } = {}) {
  const { user } = useAuth();
  const request = bagRequest(items);
  return useQuery({
    queryKey: [...QUOTE_KEY, user?.id, request, couponCode ?? null],
    queryFn: () => fetchQuote(items, couponCode),
    enabled: enabled && Boolean(user) && items.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

/** Puts a fresh quote (from a refused order) where useQuote reads it. */
export function useSetQuote() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return (items, couponCode, quote) =>
    queryClient.setQueryData(
      [...QUOTE_KEY, user?.id, bagRequest(items), couponCode ?? null],
      quote,
    );
}

/** A new key for one attempt at placing an order. */
export const newIdempotencyKey = () =>
  crypto.randomUUID?.() ??
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random()
    .toString(36)
    .slice(2)}`;

/**
 * Order as the pages show it. The server's order, with the names the pages
 * were built on (id = order number, summary = price details).
 */
export function toOrder(o) {
  const count = o.items.reduce((n, line) => n + line.quantity, 0);
  return {
    id: o.number,
    number: o.number,
    createdAt: o.createdAt,
    status: o.status,
    paymentMethod: o.payment.method,
    paymentStatus: o.payment.status,
    paymentChannel: o.payment.channel ?? null,
    items: o.items.map((line) => ({ ...line, categoryLabel: line.category })),
    summary: {
      count,
      mrp: o.totals.mrp,
      productDiscount: o.totals.mrp - o.totals.subtotal,
      subtotal: o.totals.subtotal,
      coupon: o.coupon,
      couponDiscount: o.totals.couponDiscount,
      shipping: o.totals.shipping,
      codFee: o.totals.codFee ?? 0,
      total: o.totals.total,
      savings: o.totals.mrp - o.totals.subtotal + o.totals.couponDiscount,
    },
    address: o.address,
    history: o.history,
    cancellation: o.cancellation,
    cancelledAt: o.cancellation?.at ?? null,
    cancelReason: o.cancellation?.reason ?? null,
    courier: o.courier ? { name: o.courier.name, awb: o.courier.trackingId } : null,
    deliveredAt: o.deliveredAt,
    // The tax invoice: number, date and seller, given by the server when it ships.
    invoice: o.invoice ?? null,
    estimatedDelivery: o.estimatedDelivery,
    canCancel: o.canCancel,
    // Online orders waiting for their payment: what Razorpay's window needs.
    checkout: o.checkout ?? null,
    // Returns: one per piece sent back; the window; pieces of each line that still can go.
    returns: o.returns ?? [],
    returnWindow: o.returnWindow ?? null,
    returnable: o.returnable ?? {},
  };
}

/**
 * POST /account/orders. Resolves to the order (201 new, 200 the same order
 * again for a repeated key). Throws ApiError: PRICE_CHANGED / BAG_CHANGED
 * carry the fresh quote in error.details.quote. An online order comes back
 * as pending_payment with `checkout` for Razorpay's window.
 */
export const placeOrder = ({ items, couponCode, addressId, paymentMethod, expectedTotal, key }) =>
  apiClient
    .post(
      '/account/orders',
      {
        items: bagRequest(items),
        couponCode: couponCode || undefined,
        addressId,
        paymentMethod,
        expectedTotal,
      },
      { headers: { 'Idempotency-Key': key } },
    )
    .then((r) => toOrder(r.data));

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: placeOrder,
    onSuccess: (order) => {
      if (order.checkout) return; // not an order until it is paid
      queryClient.setQueryData([...ORDERS_KEY, order.id], order);
      queryClient.invalidateQueries({ queryKey: [...ORDERS_KEY, 'list'] });
      queryClient.removeQueries({ queryKey: QUOTE_KEY });
    },
  });
}

const orderPath = (number) => `/account/orders/${encodeURIComponent(number)}`;

/** POST …/payment/verify: Razorpay's answer, checked by the server. → the paid order */
export const verifyPayment = ({ number, paymentId, gatewayOrderId, signature }) =>
  apiClient
    .post(`${orderPath(number)}/payment/verify`, { paymentId, gatewayOrderId, signature })
    .then((r) => toOrder(r.data));

/** POST …/payment: Razorpay's window again for an unpaid order. → checkout */
export const resumePayment = (number) =>
  apiClient.post(`${orderPath(number)}/payment`).then((r) => r.data.checkout);

/**
 * POST …/payment/cancel: stop paying, so the pieces go back at once.
 * → { released, status }; status 'placed' means it was paid after all.
 */
export const abandonPayment = (number) =>
  apiClient.post(`${orderPath(number)}/payment/cancel`).then((r) => r.data);

/** After a payment: the order is real now, and the bag's quote is stale. */
export function usePaymentDone() {
  const queryClient = useQueryClient();
  return (order) => {
    queryClient.setQueryData([...ORDERS_KEY, order.id], order);
    queryClient.invalidateQueries({ queryKey: [...ORDERS_KEY, 'list'] });
    queryClient.removeQueries({ queryKey: QUOTE_KEY });
  };
}

/**
 * Orders still moving are checked again every 30 seconds while the page is
 * open (never from a tab in the background), and when the shopper comes back
 * to the tab, so the status changes without a refresh.
 */
const LIVE_MS = 30_000;
const FINAL = new Set(['delivered', 'cancelled', 'expired']);
/** A return the team is still handling: its status moves too. */
const OPEN_RETURNS = new Set(['requested', 'pickup_scheduled', 'picked_up']);
const returnMoving = (order) =>
  order.returns?.some(
    (r) =>
      OPEN_RETURNS.has(r.status) || (r.status === 'completed' && r.refund?.status !== 'processed'),
  );
const moving = (order) => order && (!FINAL.has(order.status) || returnMoving(order));

/** GET /account/orders/:number */
export const fetchOrder = (number) =>
  apiClient.get(`/account/orders/${encodeURIComponent(number)}`).then((r) => toOrder(r.data));

export function useOrder(number) {
  const { user } = useAuth();
  return useQuery({
    queryKey: [...ORDERS_KEY, number],
    queryFn: () => fetchOrder(number),
    enabled: Boolean(user && number),
    retry: (count, error) => error?.status !== 404 && count < 2,
    refetchInterval: (query) => (moving(query.state.data) ? LIVE_MS : false),
    refetchOnWindowFocus: true,
  });
}

/**
 * GET /account/orders: the shopper's orders, newest first, 20 at a time
 * ("Show more" loads the next 20).
 */
export const ORDERS_PAGE_SIZE = 20;
export const fetchOrdersPage = (page = 1) =>
  apiClient
    .get('/account/orders', { params: { page, pageSize: ORDERS_PAGE_SIZE } })
    .then((r) => ({ items: r.data.items.map(toOrder), pagination: r.data.pagination }));

/**
 * The orders loaded so far as one list (data), how many there are in all
 * (total), and hasMore / loadMore / loadingMore for the "Show more" button.
 */
export function useOrders(user) {
  const query = useInfiniteQuery({
    queryKey: [...ORDERS_KEY, 'list', user?.id],
    queryFn: ({ pageParam }) => fetchOrdersPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.pageCount ? pagination.page + 1 : undefined,
    enabled: Boolean(user),
    staleTime: 30_000,
    refetchInterval: (q) =>
      q.state.data?.pages.some((p) => p.items.some(moving)) ? LIVE_MS : false,
    refetchOnWindowFocus: true,
  });
  return {
    ...query,
    data: query.data?.pages.flatMap((p) => p.items),
    total: query.data?.pages[0]?.pagination.total,
    hasMore: Boolean(query.hasNextPage),
    loadMore: query.fetchNextPage,
    loadingMore: query.isFetchingNextPage,
  };
}

/** The server says whether an order can still be cancelled (until it ships). */
export const canCancel = (order) => Boolean(order.canCancel);

/** Why a shopper cancels (the server's list; words in the orders text file). */
export const CANCEL_REASONS = [
  'ordered_by_mistake',
  'change_address',
  'delivery_too_late',
  'found_cheaper',
  'changed_mind',
  'other',
];

/** POST /account/orders/:number/cancel { reason, note } */
export const cancelOrder = ({ id, reason, note }) =>
  apiClient
    .post(`/account/orders/${encodeURIComponent(id)}/cancel`, { reason, note: note || undefined })
    .then((r) => toOrder(r.data));

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: (order) => {
      queryClient.setQueryData([...ORDERS_KEY, order.id], order);
      queryClient.invalidateQueries({ queryKey: [...ORDERS_KEY, 'list'] });
    },
  });
}

/**
 * POST /store/orders/track { number, phone }: tracking without logging in.
 * Both must match, and the answer leaves out the address, so an order number
 * alone reveals nothing. (Rate-limited on the server.)
 */
export const trackOrder = ({ orderId, phone }) =>
  apiClient.post('/store/orders/track', { number: orderId, phone }).then(({ data }) => ({
    ...data,
    id: data.number,
    items: data.items.map((line, index) => ({ ...line, id: String(index) })),
    summary: { total: data.total },
    courier: data.courier ? { name: data.courier.name, awb: data.courier.trackingId } : null,
    cancelledAt: data.history.find((h) => h.status === 'cancelled')?.at ?? null,
  }));

/* ---------------- Returns ---------------- */

/** Pieces of this line that can still be sent back (0 once the window closes). */
export const returnableOf = (order, lineId) => order.returnable?.[lineId] ?? 0;
export const canReturn = (order) =>
  Boolean(order.returnWindow?.open) && Object.values(order.returnable ?? {}).some((n) => n > 0);

/**
 * A photo for a return, straight from the phone to Cloudinary: the server
 * signs one upload into the returns folder (POST /account/returns/photos/sign),
 * the browser sends the file. Big phone photos are made smaller first, so
 * they go up quickly on mobile data. Resolves to { url, publicId }.
 */
export async function uploadReturnPhoto(file) {
  const { data } = await apiClient.post('/account/returns/photos/sign');
  const form = new FormData();
  Object.entries(data.fields).forEach(([key, value]) => form.append(key, value));
  form.append('file', await shrinkPhoto(file));
  const res = await fetch(data.uploadUrl, { method: 'POST', body: form });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.secure_url) {
    const error = new Error('Photo upload failed');
    error.code = 'PHOTO_UPLOAD_FAILED';
    throw error;
  }
  return { url: body.secure_url, publicId: body.public_id };
}

const MAX_SIDE = 1600;
async function shrinkPhoto(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    return blob ?? file;
  } catch {
    return file; // An older browser: send it as it is (Cloudinary scales it).
  }
}

/** POST /account/orders/:number/returns { items: [{ lineId, quantity, reason }], comment, photos, upi } */
export const requestReturn = ({ number, ...body }) =>
  apiClient
    .post(`/account/orders/${encodeURIComponent(number)}/returns`, body)
    .then((r) => toOrder(r.data));

/** POST /account/returns/:number/withdraw: before the pickup is booked. */
export const withdrawReturn = (returnNumber) =>
  apiClient
    .post(`/account/returns/${encodeURIComponent(returnNumber)}/withdraw`)
    .then((r) => toOrder(r.data));

function useOrderMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (order) => {
      queryClient.setQueryData([...ORDERS_KEY, order.id], order);
      queryClient.invalidateQueries({ queryKey: [...ORDERS_KEY, 'list'] });
    },
  });
}

export const useRequestReturn = () => useOrderMutation(requestReturn);
export const useWithdrawReturn = () => useOrderMutation(withdrawReturn);
