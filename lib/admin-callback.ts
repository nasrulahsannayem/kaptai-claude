/**
 * Validates and normalizes `callbackUrl` for admin sign-in redirects so only
 * internal `/admin...` paths (excluding `/admin/login`) are allowed.
 */
export function getSafeAdminCallbackUrl(raw: string | null | undefined, origin?: string): string {
  if (!raw) return '/admin';
  const trimmed = raw.trim();
  if (!trimmed) return '/admin';

  if (trimmed.startsWith('/admin') && !trimmed.startsWith('//') && !trimmed.startsWith('/admin/login')) {
    return trimmed;
  }

  try {
    const base = origin || 'https://kaptaiecovalley.com';
    const parsed = new URL(trimmed, base);
    if (origin && parsed.origin !== origin) {
      return '/admin';
    }
    if (
      !origin &&
      !/^https?:\/\//i.test(trimmed)
    ) {
      return '/admin';
    }
    const path = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (path.startsWith('/admin') && !path.startsWith('//') && !path.startsWith('/admin/login')) {
      return path;
    }
  } catch {
    return '/admin';
  }

  return '/admin';
}
