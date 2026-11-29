import { afterEach, describe, expect, it } from 'vitest';
import i18n from 'i18next';
import de from './locales/de.json';
import en from './locales/en.json';
import { changeLanguage } from './i18n';

describe('translations', () => {
  afterEach(async () => {
    await changeLanguage('en');
    localStorage.clear();
  });

  it('has the same keys in every language', () => {
    expect(Object.keys(de).sort()).toEqual(Object.keys(en).sort());
  });

  it('starts with English and loads German on demand', async () => {
    expect(i18n.hasResourceBundle('en', 'translation')).toBe(true);
    await changeLanguage('de');
    expect(i18n.hasResourceBundle('de', 'translation')).toBe(true);
    expect(i18n.t('login')).toBe(de.login);
    expect(localStorage.getItem('language')).toBe('de');
  });

  it('keeps the page language attribute in sync', async () => {
    await changeLanguage('de');
    expect(document.documentElement.getAttribute('lang')).toBe('de');
  });
});
