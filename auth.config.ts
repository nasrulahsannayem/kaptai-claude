import type { NextAuthConfig } from 'next-auth';
import { isValidRole, type AdminRole, type PermissionMap } from '@/lib/rbac';

// Edge-safe shared config. No Node-only imports (no DB, no crypto) here:
// middleware reads the JWT session cookie for fast initial routing while
// Node Server Components and API routes re-verify the user against MySQL.
export const authConfig: NextAuthConfig = {
  trustHost: true,
  session: { strategy: 'jwt', maxAge: 60 * 60 * 12 },
  pages: { signIn: '/admin/login' },
  providers: [],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        const uid = Number(user.id);
        if (Number.isFinite(uid) && uid > 0) token.uid = uid;
        if (user.email) token.email = user.email;
        if (user.name) token.name = user.name;
        if (user.role && isValidRole(user.role)) token.role = user.role;
        if (user.permissions) token.permissions = user.permissions;
        if (typeof user.tokenVersion === 'number') token.tokenVersion = user.tokenVersion;
        if (typeof user.mustChangePassword === 'boolean') {
          token.mustChangePassword = user.mustChangePassword;
        }
      }
      if (trigger === 'update' && session) {
        const s = session as {
          email?: string;
          name?: string;
          role?: AdminRole;
          permissions?: PermissionMap;
          tokenVersion?: number;
          mustChangePassword?: boolean;
        };
        if (s.email) token.email = s.email;
        if (s.name) token.name = s.name;
        if (s.role && isValidRole(s.role)) token.role = s.role;
        if (s.permissions) token.permissions = s.permissions;
        if (typeof s.tokenVersion === 'number') token.tokenVersion = s.tokenVersion;
        if (typeof s.mustChangePassword === 'boolean') {
          token.mustChangePassword = s.mustChangePassword;
        }
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        if (token.uid) session.user.id = String(token.uid);
        if (token.email) session.user.email = token.email;
        if (token.name) session.user.name = token.name;
        session.user.role = (token.role && isValidRole(token.role) ? token.role : 'viewer') as AdminRole;
        session.user.permissions = (token.permissions ?? {}) as PermissionMap;
        session.user.tokenVersion = typeof token.tokenVersion === 'number' ? token.tokenVersion : 0;
        session.user.mustChangePassword = Boolean(token.mustChangePassword);
      }
      return session;
    },
    authorized({ auth: session, request }) {
      const pathname = request.nextUrl.pathname;
      const isAdminPage = pathname.startsWith('/admin');
      const isLoginPage = pathname.startsWith('/admin/login');
      if (!isLoginPage && !isAdminPage) return true;
      if (isLoginPage) return true;
      return Boolean(session?.user?.id && session?.user?.email);
    },
  },
};
