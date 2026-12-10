import { useCallback } from 'react';
import { createPersistentStore } from '@/lib/createPersistentStore';

/**
 * "Notify me when back in stock". DEMO: kept on this device.
 * Real API: POST /products/:slug/stock-alerts { size, phone } stores the
 * request; when the admin restocks that size the server sends a WhatsApp /
 * SMS to everyone waiting (and the admin sees demand per size).
 */
const store = createPersistentStore('vs:stock-alerts', []);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function subscribeStockAlert({ slug, size, phone }) {
  await wait(700);
  store.set((alerts) => [
    ...alerts.filter((a) => !(a.slug === slug && a.size === size)),
    { slug, size, phone, createdAt: new Date().toISOString() },
  ]);
  return { data: { subscribed: true } };
}

export function useStockAlerts(slug) {
  const alerts = store.useValue();
  const isWatching = useCallback(
    (size) => alerts.some((a) => a.slug === slug && a.size === size),
    [alerts, slug],
  );
  return { isWatching };
}
