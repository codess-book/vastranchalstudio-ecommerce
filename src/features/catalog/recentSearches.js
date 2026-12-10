import { useCallback } from 'react';
import { createPersistentStore } from '@/lib/createPersistentStore';

const MAX = 6;
const store = createPersistentStore('vs:recent-searches', []);

/** The shopper's last few searches, newest first (this device only). */
export function useRecentSearches() {
  const terms = store.useValue();
  const add = useCallback((term) => {
    const clean = term.trim();
    if (!clean) return;
    store.set((list) =>
      [clean, ...list.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, MAX),
    );
  }, []);
  const clear = useCallback(() => store.set([]), []);
  return { terms, add, clear };
}

export const POPULAR_SEARCHES = [
  'Silk saree',
  'Kurta set',
  'Co-ord set',
  'Lehenga',
  'Dress',
  'Cotton',
];
