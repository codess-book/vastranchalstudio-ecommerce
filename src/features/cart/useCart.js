import { useCallback, useMemo } from 'react';
import { createPersistentStore } from '@/lib/createPersistentStore';

/**
 * Guest bag (localStorage, synced across tabs). After login it is merged
 * into the server cart, and at checkout the server re-prices every line:
 * prices stored here are for display only and are never trusted.
 *
 * Line: { id, slug, name, categoryLabel, image, price, mrp, size, sizes, color, quantity }
 * `id` = slug + size + colour, so the same piece in another size is a new line.
 * `sizes` lets the bag offer a size change without refetching the product.
 */
export const MAX_QTY_PER_LINE = 5;

const store = createPersistentStore('vs:cart', []);

export const lineId = (slug, size, color) => [slug, size, color].filter(Boolean).join('__');
const clampQty = (quantity) => Math.max(1, Math.min(quantity, MAX_QTY_PER_LINE));

/** Puts `line` into `lines`, merging quantities with an identical line. */
function upsert(lines, line, index = 0) {
  const existing = lines.find((l) => l.id === line.id);
  if (existing) {
    return lines.map((l) =>
      l.id === line.id ? { ...l, quantity: clampQty(l.quantity + line.quantity) } : l,
    );
  }
  const next = [...lines];
  next.splice(Math.min(index, next.length), 0, line);
  return next;
}

export function useCart() {
  const items = store.useValue();

  const add = useCallback(({ product, size, color, quantity = 1 }) => {
    const sizes = product.sizeOptions
      ? product.sizeOptions.filter((o) => o.available).map((o) => o.value)
      : (product.sizes ?? [size]);
    store.set((lines) =>
      upsert(lines, {
        id: lineId(product.slug, size, color),
        slug: product.slug,
        name: product.name,
        categoryLabel: product.categoryLabel,
        image: product.images[0],
        price: product.price,
        mrp: product.mrp,
        size,
        sizes,
        color,
        quantity: clampQty(quantity),
      }),
    );
  }, []);

  const setQuantity = useCallback((id, quantity) => {
    store.set((lines) =>
      lines.map((line) => (line.id === id ? { ...line, quantity: clampQty(quantity) } : line)),
    );
  }, []);

  /** Changes a line's size in place (merging if that size is already in the bag). */
  const changeSize = useCallback((id, size) => {
    store.set((lines) => {
      const index = lines.findIndex((l) => l.id === id);
      if (index === -1) return lines;
      const line = lines[index];
      const rest = lines.filter((l) => l.id !== id);
      return upsert(rest, { ...line, size, id: lineId(line.slug, size, line.color) }, index);
    });
  }, []);

  const remove = useCallback((id) => store.set((lines) => lines.filter((l) => l.id !== id)), []);

  /** Puts a removed line back where it was (for "Undo"). */
  const restore = useCallback(
    (line, index) => store.set((lines) => upsert(lines, line, index)),
    [],
  );

  const clear = useCallback(() => store.set([]), []);

  /**
   * Keeps the prices saved with each line in step with the server's quote,
   * so the bag never shows an old price. Changes nothing when they match.
   */
  const syncPrices = useCallback((priced) => {
    const byKey = new Map(
      priced
        .filter((l) => typeof l.price === 'number')
        .map((l) => [lineId(l.slug, l.size, l.color), l]),
    );
    store.set((lines) => {
      let changed = false;
      const next = lines.map((line) => {
        const fresh = byKey.get(line.id);
        if (!fresh || (fresh.price === line.price && fresh.mrp === line.mrp)) return line;
        changed = true;
        return { ...line, price: fresh.price, mrp: fresh.mrp };
      });
      return changed ? next : lines;
    });
  }, []);

  const totals = useMemo(() => {
    const count = items.reduce((sum, line) => sum + line.quantity, 0);
    const mrp = items.reduce((sum, line) => sum + (line.mrp || line.price) * line.quantity, 0);
    const subtotal = items.reduce((sum, line) => sum + line.price * line.quantity, 0);
    return { count, mrp, subtotal, savings: mrp - subtotal };
  }, [items]);

  return { items, ...totals, add, setQuantity, changeSize, remove, restore, clear, syncPrices };
}
