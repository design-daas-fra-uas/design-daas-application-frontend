import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';

// English is bundled (it is the fallback); other languages load when they are first needed.
const loaders = { de: () => import('./locales/de.json') };

const loadLanguage = async (lng) => {
  if (!loaders[lng] || i18n.hasResourceBundle(lng, 'translation')) return;
  const bundle = await loaders[lng]();
  i18n.addResourceBundle(lng, 'translation', bundle.default);
};

const stored = localStorage.getItem('language') || 'en';

i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  partialBundledLanguages: true,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

// Resolves when the stored language is loaded and active; index.jsx waits for it before rendering.
export const i18nReady = loadLanguage(stored).then(() => i18n.changeLanguage(stored));

// Screen readers pick their pronunciation from <html lang>, so keep it in sync.
const syncDocumentLanguage = (lng) => document.documentElement.setAttribute('lang', lng);
syncDocumentLanguage(i18n.language);
i18n.on('languageChanged', syncDocumentLanguage);

export const changeLanguage = async (lng) => {
  localStorage.setItem('language', lng);
  await loadLanguage(lng);
  return i18n.changeLanguage(lng);
};
