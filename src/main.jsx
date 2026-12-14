import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/jost';
import { loadStoreSettings } from '@/features/settings/storeSettings';
import '@/styles/index.css';

// Settings first: some parts of the app read them once, when they load.
await loadStoreSettings();
const { default: App } = await import('@/app/App');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
