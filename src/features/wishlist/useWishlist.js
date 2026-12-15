import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/session';
import i18n, { apiErrorText } from '@/i18n';
import { createPersistentStore } from '@/lib/createPersistentStore';
import { queryClient } from '@/lib/queryClient';
import { apiClient } from '@/services/api/apiClient';

/**
 * The wishlist. Signed out: kept on this device (localStorage, synced across
 * tabs). Signed in: saved to the account (/account/wishlist), and what was
 * on the device is merged into it at sign-in (mergeGuestWishlist).
 * Components use this one hook either way.
 *
 * Items are product cards: { slug, name, categoryLabel, images, price, mrp }.
 */
const guestStore = createPersistentStore('vs:wishlist', []);

const queryKey = (userId) => ['account', userId, 'wishlist'];
const fetchWishlist = () => apiClient.get('/account/wishlist').then((r) => r.data);

const snapshot = ({ slug, name, categoryLabel, category, images, price, mrp }) => ({
  slug,
  name,
  categoryLabel: categoryLabel ?? category,
  images,
  price,
  mrp,
});

/** After sign-in: moves the device's wishlist into the account. */
export async function mergeGuestWishlist(userId) {
  const slugs = guestStore.get().map((item) => item.slug);
  if (!slugs.length) return;
  const { data } = await apiClient.post('/account/wishlist/merge', { slugs });
  queryClient.setQueryData(queryKey(userId), data);
  guestStore.set([]);
}

/**
 * Changes the account's list on screen at once, then on the server; if the
 * server says no, the list goes back and the shopper is told why.
 */
async function changeOnServer(userId, change, request) {
  const key = queryKey(userId);
  await queryClient.cancelQueries({ queryKey: key });
  const before = queryClient.getQueryData(key);
  queryClient.setQueryData(key, (list = []) => change(list));
  try {
    await request();
  } catch (error) {
    queryClient.setQueryData(key, before);
    toast.error(apiErrorText(error));
    throw error;
  }
}

export function useWishlist() {
  const { user } = useAuth();
  const userId = user?.id;
  const guestItems = guestStore.useValue();
  const server = useQuery({
    queryKey: queryKey(userId),
    queryFn: fetchWishlist,
    enabled: Boolean(userId),
    staleTime: 5 * 60_000,
  });
  const items = userId ? (server.data ?? []) : guestItems;

  const has = useCallback((slug) => items.some((item) => item.slug === slug), [items]);

  const add = useCallback(
    (product) => {
      if (!userId) {
        guestStore.set((list) =>
          list.some((i) => i.slug === product.slug) ? list : [snapshot(product), ...list],
        );
        return Promise.resolve();
      }
      return changeOnServer(
        userId,
        (list) => (list.some((i) => i.slug === product.slug) ? list : [snapshot(product), ...list]),
        () => apiClient.put(`/account/wishlist/${encodeURIComponent(product.slug)}`),
      );
    },
    [userId],
  );

  const remove = useCallback(
    (slug) => {
      if (!userId) {
        guestStore.set((list) => list.filter((item) => item.slug !== slug));
        return Promise.resolve();
      }
      return changeOnServer(
        userId,
        (list) => list.filter((item) => item.slug !== slug),
        () => apiClient.delete(`/account/wishlist/${encodeURIComponent(slug)}`),
      );
    },
    [userId],
  );

  const toggle = useCallback(
    (product) => {
      const saved = items.some((item) => item.slug === product.slug);
      (saved ? remove(product.slug) : add(product))
        .then(() =>
          toast.success(i18n.t(saved ? 'catalog:wishlist.unsaved' : 'catalog:wishlist.saved')),
        )
        .catch(() => {});
    },
    [items, add, remove],
  );

  /** Adds without toggling (used by "Move to wishlist"); no toast. */
  const save = useCallback((product) => add(product).catch(() => {}), [add]);

  /** Puts a removed item back (for "Undo"); on the account it goes back to the top. */
  const restore = useCallback(
    (item, index) => {
      if (userId) return add(item).catch(() => {});
      guestStore.set((list) => {
        if (list.some((i) => i.slug === item.slug)) return list;
        const next = [...list];
        next.splice(Math.min(index, next.length), 0, item);
        return next;
      });
      return Promise.resolve();
    },
    [userId, add],
  );

  const removeQuietly = useCallback((slug) => remove(slug).catch(() => {}), [remove]);

  return {
    items,
    count: items.length,
    isLoading: Boolean(userId) && server.isPending,
    has,
    toggle,
    save,
    remove: removeQuietly,
    restore,
  };
}
