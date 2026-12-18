import { useCallback } from 'react';
import { createPersistentStore } from '@/lib/createPersistentStore';
import { apiClient } from '@/services/api/apiClient';

/**
 * "Notify me when back in stock". The request is saved on the server (the
 * admin sees who is waiting for each size); this device also remembers it,
 * so the button says "You're on the list" next time.
 */
const store = createPersistentStore('vs:stock-alerts', []);

export async function subscribeStockAlert({ slug, size, phone, email }) {
  const response = await apiClient.post(
    `/store/products/${encodeURIComponent(slug)}/stock-alerts`,
    {
      size,
      phone,
      // Optional: with it the shopper is emailed by itself when the size is back.
      email: email || undefined,
    },
  );
  store.set((alerts) => [
    ...alerts.filter((a) => !(a.slug === slug && a.size === size)),
    { slug, size, createdAt: new Date().toISOString() },
  ]);
  return response;
}

export function useStockAlerts(slug) {
  const alerts = store.useValue();
  const isWatching = useCallback(
    (size) => alerts.some((a) => a.slug === slug && a.size === size),
    [alerts, slug],
  );
  return { isWatching };
}
