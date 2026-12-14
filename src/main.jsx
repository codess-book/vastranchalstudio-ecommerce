import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/jost';
// Hindi text. Each font only downloads when Devanagari letters are on screen.
import '@fontsource-variable/noto-sans-devanagari';
import '@fontsource-variable/noto-serif-devanagari';
import { loadStoreSettings } from '@/features/settings/storeSettings';
import { i18nReady } from '@/i18n';
import '@/styles/index.css';

// Settings first: some parts of the app read them once, when they load.
await Promise.all([loadStoreSettings(), i18nReady]);
const { default: App } = await import('@/app/App');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
