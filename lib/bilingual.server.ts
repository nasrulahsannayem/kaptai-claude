import { cookies } from 'next/headers';

/**
 * Supported locales
 */
export type Locale = 'bn' | 'en';

/**
 * Cookie name for storing user's language preference.
 */
export const LANG_COOKIE = 'kev-lang';

/**
 * Default locale when none is stored.
 */
export const DEFAULT_LOCALE: Locale = 'en';

/**
 * Server-side: read locale from cookies.
 * Returns 'en' if cookie is missing or invalid.
 */
export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const value = cookieStore.get(LANG_COOKIE)?.value;
  if (value === 'bn' || value === 'en') return value;
  return DEFAULT_LOCALE;
}

/**
 * Server-side: get locale as a plain string (for non-async contexts).
 * Use only when you know cookies() is available (e.g., in Server Components).
 */
export function getLocaleSync(): Locale {
  // This is a fallback for sync Server Component contexts.
  // In practice, prefer the async getLocale().
  try {
    const cookieStore = cookies() as unknown as { get?: (name: string) => { value?: string } };
    const value = cookieStore?.get?.(LANG_COOKIE)?.value;
    if (value === 'bn' || value === 'en') return value;
  } catch {
    // cookies() not available in this context
  }
  return DEFAULT_LOCALE;
}

/**
 * Server-side: set locale cookie.
 * Use in Server Actions or Route Handlers.
 */
export async function setLocale(locale: Locale): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(LANG_COOKIE, locale, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365, // 1 year
    path: '/',
  });
}