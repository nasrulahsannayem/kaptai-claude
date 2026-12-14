import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { isAdminEmail } from '@/lib/admin';

/**
 * Server-side guard for every /api/admin/* and /api/bookings route.
 * Run it at the top of a mutating handler; it returns a 401/403 response when
 * the request must be rejected, or null when the caller is an authorized
 * admin. This is the authoritative check — the edge middleware is a first
 * line, but API routes re-verify here so they are safe on their own too.
 *
 * The session's email is only trusted when it is one of the three whitelisted
 * admin addresses (see lib/admin.ts).
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email || !isAdminEmail(email)) {
    if (!email) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, error: 'Forbidden: admin access required' }, { status: 403 });
  }
  return null;
}
