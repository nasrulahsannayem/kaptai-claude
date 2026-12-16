import type { NextAuthConfig } from 'next-auth';
import { isAdminEmail } from '@/lib/admin';

// Edge-safe shared config. No Node-only imports (no DB, no crypto) here:
// this object is fed to the middleware so admin pages can read the JWT
// session on the edge. The Credentials provider is added in ./auth.ts.
export const authConfig: NextAuthConfig = {
  // We run behind an aaPanel nginx reverse proxy on the VPS, so the app sees
  // the forwarded Host header rather than a literal localhost. trustHost tells
  // next-auth to trust that header instead of rejecting every request with
  // UntrustedHost.
  trustHost: true,
  session: { strategy: 'jwt' },
  pages: { signIn: '/admin/login' },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user?.email) token.email = user.email;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.email) session.user.email = token.email;
      return session;
    },
    // Route-level gate used by the middleware. The JWT carries the email,
    // so this is pure and edge-safe — no database access.
    authorized({ auth: session, request }) {
      const isAdminPage = request.nextUrl.pathname.startsWith('/admin');
      const isLoginPage = request.nextUrl.pathname.startsWith('/admin/login');
      if (!isLoginPage && !isAdminPage) return true;
      // No session yet: let the login page through, send everything else there.
      if (!session?.user?.email) return isLoginPage;
      // Session exists but the email is not on the admin whitelist: lock out.
      if (!isLoginPage && !isAdminEmail(session.user.email)) return false;
      return true;
    },
  },
};
