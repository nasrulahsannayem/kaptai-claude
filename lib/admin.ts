// The only three emails that may access the admin panel. This is the single
// source of truth for admin authorization — anything not on this list is
// denied, in both the edge middleware and the server-side API guard.
export const ADMIN_EMAILS = [
  'nasrulpust@gmail.com',
  'kaptaiecovalley@gmail.com',
  'mushfiqurrahman2929@gmail.com',
] as const;

/** Pure, edge-safe check. No DB, no env — usable from middleware. */
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const e = email.trim().toLowerCase();
  return (ADMIN_EMAILS as readonly string[]).includes(e);
}
