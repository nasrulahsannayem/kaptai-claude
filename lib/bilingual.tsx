import { useState, useEffect, useCallback } from 'react';

/**
 * Supported locales
 */
export type Locale = 'bn' | 'en';

/**
 * Bilingual text pair — single source of truth for BN/EN content.
 * Matches the `Bi` type from lib/content.ts.
 */
export interface Bi {
  bn: string;
  en: string;
}

/**
 * Create a bilingual pair.
 */
export const bi = (bn: string, en: string): Bi => ({ bn, en });

/**
 * Cookie name for storing user's language preference.
 */
export const LANG_COOKIE = 'kev-lang';
const LANG_EVENT = 'kev-lang-change';

/**
 * Default locale when none is stored.
 */
export const DEFAULT_LOCALE: Locale = 'en';

/**
 * Client-side: get current locale from document.documentElement.lang.
 * Falls back to localStorage then default.
 */
export function getClientLocale(): Locale {
  if (typeof document !== 'undefined') {
    const htmlLang = document.documentElement.lang;
    if (htmlLang === 'bn' || htmlLang === 'en') return htmlLang;
  }
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem(LANG_COOKIE) as Locale | null;
    if (saved === 'bn' || saved === 'en') return saved;
  }
  return DEFAULT_LOCALE;
}

function persistLocale(nextLang: Locale) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = nextLang;
    const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${LANG_COOKIE}=${nextLang}; path=/; max-age=31536000; SameSite=Lax${secure}`;
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(LANG_COOKIE, nextLang);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<Locale>(LANG_EVENT, { detail: nextLang }));
  }
}

/**
 * Client-side: manage active language and sync across mounted components,
 * localStorage, document.documentElement.lang, and cookie.
 */
export function useLang() {
  const [lang, setLangState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    const initial = getClientLocale();
    setLangState(initial);
    document.documentElement.lang = initial;

    const handleChange = (e: Event) => {
      const next = (e as CustomEvent<Locale>).detail;
      if (next === 'bn' || next === 'en') {
        setLangState(next);
      }
    };
    window.addEventListener(LANG_EVENT, handleChange);
    return () => window.removeEventListener(LANG_EVENT, handleChange);
  }, []);

  const setLang = useCallback((nextLang: Locale) => {
    setLangState(nextLang);
    persistLocale(nextLang);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const nextLang: Locale = prev === 'en' ? 'bn' : 'en';
      persistLocale(nextLang);
      return nextLang;
    });
  }, []);

  return { lang, setLang, toggleLang };
}
