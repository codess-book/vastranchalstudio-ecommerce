import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/jost';
// Hindi text. Each font only downloads when Devanagari letters are on screen.
import '@fontsource-variable/noto-sans-devanagari';
import '@fontsource-variable/noto-serif-devanagari';
import { homeContentQuery } from '@/features/content/contentApi';
import { loadStoreSettings } from '@/features/settings/storeSettings';
import i18n, { i18nReady } from '@/i18n';
import '@/lib/installApp';
import { homeFromTop } from '@/lib/homeFromTop';
import { queryClient } from '@/lib/queryClient';
import '@/styles/index.css';

// index.html's fallback title and preview tags: each page renders its own (components/seo).
document.querySelectorAll('head [data-seo-default]').forEach((el) => el.remove());

homeFromTop();

// The home page's words and photos are fetched now, alongside the settings,
// instead of after the whole app has loaded. (The app's files are already
// downloading too: vite.config.js lists them in index.html.)
const onHome = window.location.pathname === '/';
if (onHome) queryClient.prefetchQuery(homeContentQuery);
// The home page's words too: otherwise each section asks for them only once
// it first draws, one round trip after another on a slow phone.
if (onHome) i18nReady.then(() => i18n.loadNamespaces(['home', 'catalog'])).catch(() => {});

// Settings first: some parts of the app read them once, when they load.
await Promise.all([loadStoreSettings(), i18nReady]);
// The home page itself loads with the app, not after it.
if (onHome) import('@/pages/home/HomePage').catch(() => {});
const { default: App } = await import('@/app/App');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Once the first page is up and the phone is idle, fetch the product and
// collection pages' code, so the first tap on a product opens it at once.
const warmPages = () => {
  import('@/pages/shop/ProductPage').catch(() => {});
  import('@/pages/shop/CollectionPage').catch(() => {});
  i18n.loadNamespaces('catalog').catch(() => {});
};
const whenIdle = () =>
  window.requestIdleCallback ? window.requestIdleCallback(warmPages) : setTimeout(warmPages, 1500);
if (document.readyState === 'complete') whenIdle();
else window.addEventListener('load', whenIdle, { once: true });
