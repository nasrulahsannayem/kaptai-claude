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

/**
 * Client-side: toggle language and persist to localStorage + cookie.
 * Call from LanguageToggle component.
 */
export function useLang() {
  const [lang, setLang] = useState<Locale>(DEFAULT_LOCALE);

  // Initialize from localStorage on mount
  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(LANG_COOKIE) as Locale | null;
      if (saved === 'bn' || saved === 'en') {
        setLang(saved);
        document.documentElement.lang = saved;
      }
    }
  }, []);

  const toggleLang = useCallback(() => {
    const nextLang: Locale = lang === 'en' ? 'bn' : 'en';
    setLang(nextLang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = nextLang;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LANG_COOKIE, nextLang);
    }
    // Also set cookie for server-side reads on next navigation
    document.cookie = `${LANG_COOKIE}=${nextLang}; path=/; max-age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
  }, [lang]);

  return { lang, toggleLang };
}


