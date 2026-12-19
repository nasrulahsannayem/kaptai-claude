/**
 * Helpers to detect when MySQL is unconfigured or unreachable so pages and
 * API routes can render clear fallback states instead of opaque 500 errors.
 */
export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return false;
  if (url.includes('dummy:dummy@127.0.0.1')) return false;
  if (url.includes('ep-xxxx') || url.includes('aws-region.neon.tech')) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'mysql:' || parsed.protocol === 'mysql2:';
  } catch {
    return false;
  }
}

export function isDbUnavailableError(error: unknown): boolean {
  if (!isDatabaseConfigured()) return true;
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: string; cause?: { code?: string }; message?: string };
  const code = err.code ?? err.cause?.code ?? '';
  const unavailableCodes = new Set([
    'ECONNREFUSED',
    'ENOTFOUND',
    'ETIMEDOUT',
    'EHOSTUNREACH',
    'PROTOCOL_CONNECTION_LOST',
    'ER_ACCESS_DENIED_ERROR',
    'ER_BAD_DB_ERROR',
  ]);
  if (unavailableCodes.has(code)) return true;
  const msg = (err.message ?? '').toLowerCase();
  return msg.includes('econnrefused') || msg.includes('connect') || msg.includes('access denied');
}
