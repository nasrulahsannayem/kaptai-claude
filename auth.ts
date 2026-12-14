import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { authConfig } from './auth.config';
import { isAdminEmail } from '@/lib/admin';

// Node-runtime config: layered on top of the edge-safe authConfig. Adds the
// Google OAuth provider and, critically, a credentials-free email gate so
// that even a valid Google login is rejected unless the email is one of the
// three whitelisted admin addresses.
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    GoogleProvider({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    // Authoritative gate: the JWT's email (set in the jwt callback) must be on
    // the whitelist or the session is refused at sign-in time.
    signIn({ user, profile }) {
      const email = profile?.email ?? user?.email;
      if (!isAdminEmail(email)) return false;
      return true;
    },
  },
});
