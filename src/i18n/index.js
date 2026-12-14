import i18n from 'i18next';
import resourcesToBackend from 'i18next-resources-to-backend';
import { initReactI18next } from 'react-i18next';
import { createPersistentStore } from '@/lib/createPersistentStore';

/**
 * Shop languages. English is the source; every key must also exist in Hindi
 * (`npm run i18n:check` fails otherwise). Text is split into one file per
 * area (namespace), loaded when that area is opened.
 *
 * Only the shop's own words are translated. What the team types in the
 * admin (product names, banners, FAQs, policies) shows as typed.
 */
export const LANGUAGES = [
  { id: 'en', label: 'English', short: 'EN', locale: 'en-IN' },
  { id: 'hi', label: 'हिंदी', short: 'हिं', locale: 'hi-IN' },
];

/** The shopper's choice, remembered on this device. English until they switch. */
export const languageStore = createPersistentStore('vs:language', 'en');

const saved = languageStore.get();
const initial = LANGUAGES.some((l) => l.id === saved) ? saved : 'en';

/** 'en-IN' or 'hi-IN', for dates. Digits stay 0-9 in both. */
export const currentLocale = () =>
  LANGUAGES.find((l) => l.id === i18n.resolvedLanguage)?.locale ?? 'en-IN';

const applyToDocument = (lng) => {
  document.documentElement.lang = lng;
};

i18n.on('languageChanged', (lng) => {
  applyToDocument(lng);
  languageStore.set(lng);
});

export const i18nReady = i18n
  .use(resourcesToBackend((lng, ns) => import(`../locales/${lng}/${ns}.json`)))
  .use(initReactI18next)
  .init({
    lng: initial,
    fallbackLng: 'en',
    supportedLngs: LANGUAGES.map((l) => l.id),
    ns: ['common', 'errors'],
    defaultNS: 'common',
    fallbackNS: 'common',
    interpolation: { escapeValue: false }, // React already escapes.
    returnNull: false,
    // In development, any text without words shows as a console error.
    saveMissing: import.meta.env.DEV,
    missingKeyHandler: (lngs, ns, key) => console.error(`Missing text: ${ns}:${key} (${lngs})`),
  })
  .then(() => applyToDocument(initial));

export default i18n;

/** An API error in the shopper's language: by its code, else the server's words. */
export function apiErrorText(error) {
  if (!error) return '';
  const code = error.code;
  if (code && i18n.exists(`errors:${code}`)) {
    return i18n.t(`errors:${code}`, error.params ?? error.details?.params ?? {});
  }
  return error.message || i18n.t('errors:UNKNOWN_ERROR');
}
