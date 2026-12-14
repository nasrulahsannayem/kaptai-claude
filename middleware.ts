import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

// The edge-safe authConfig (no DB) builds a NextAuth instance whose `auth`
// handler reads the JWT session cookie and enforces the `authorized` callback.
// That is what protects /admin and the admin API at the edge.
export default NextAuth(authConfig).auth;

export const config = {
  // Protect the admin UI, the admin API, and the booking API. The admin login
  // page stays reachable so a logged-out visitor can be sent there.
  matcher: ['/admin/:path*', '/api/admin/:path*', '/api/bookings/:path*'],
};
