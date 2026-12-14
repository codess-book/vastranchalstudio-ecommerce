import { applyCommerceSettings } from '@/config/commerce';
import { applySiteSettings } from '@/config/site';
import { apiClient } from '@/services/api/apiClient';

/**
 * The store's settings (contact details, delivery and return rules, top bar)
 * from the admin. They are put in place before the app first renders:
 *  - a returning visitor starts at once with the copy saved on this device,
 *    and the fresh copy is fetched alongside (used from the next screen on);
 *  - a first visit waits for them briefly, falling back to the built-in
 *    values if the server is slow.
 */

const KEY = 'vs:settings';
const FIRST_VISIT_WAIT_MS = 2500;

function apply(settings) {
  applySiteSettings(settings);
  applyCommerceSettings(settings);
}

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

async function fetchFresh() {
  const { data } = await apiClient.get('/store/settings');
  apply(data);
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private mode or full storage: the next visit simply waits again.
  }
  return data;
}

export async function loadStoreSettings() {
  const saved = readSaved();
  const fresh = fetchFresh().catch(() => null);
  if (saved?.store && saved.shipping) {
    apply(saved);
    return;
  }
  await Promise.race([fresh, new Promise((resolve) => setTimeout(resolve, FIRST_VISIT_WAIT_MS))]);
}
