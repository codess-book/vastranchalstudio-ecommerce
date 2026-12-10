import { useCallback } from 'react';
import { toast } from 'sonner';
import { createPersistentStore } from '@/lib/createPersistentStore';

/**
 * Guest wishlist (localStorage, synced across tabs). After login it is
 * merged into the account's wishlist on the server; components keep
 * using this same hook.
 *
 * Items are small product snapshots so the wishlist page renders without
 * refetching: { slug, name, categoryLabel, images, price, mrp }.
 */
const store = createPersistentStore('vs:wishlist', []);

const snapshot = ({ slug, name, categoryLabel, category, images, price, mrp }) => ({
  slug,
  name,
  categoryLabel: categoryLabel ?? category,
  images,
  price,
  mrp,
});

export function useWishlist() {
  const items = store.useValue();

  const has = useCallback((slug) => items.some((item) => item.slug === slug), [items]);

  const toggle = useCallback((product) => {
    const saved = store.get().some((item) => item.slug === product.slug);
    store.set((list) =>
      saved ? list.filter((item) => item.slug !== product.slug) : [snapshot(product), ...list],
    );
    toast.success(saved ? 'Removed from wishlist' : 'Saved to wishlist');
  }, []);

  /** Adds without toggling (used by "Move to wishlist"); no toast. */
  const save = useCallback((product) => {
    if (store.get().some((item) => item.slug === product.slug)) return;
    store.set((list) => [snapshot(product), ...list]);
  }, []);

  const remove = useCallback(
    (slug) => store.set((list) => list.filter((item) => item.slug !== slug)),
    [],
  );

  /** Puts a removed item back where it was (for "Undo"). */
  const restore = useCallback((item, index) => {
    store.set((list) => {
      if (list.some((i) => i.slug === item.slug)) return list;
      const next = [...list];
      next.splice(Math.min(index, next.length), 0, item);
      return next;
    });
  }, []);

  return { items, count: items.length, has, toggle, save, remove, restore };
}
