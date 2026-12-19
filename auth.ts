import NextAuth, { CredentialsSignin } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { authConfig } from './auth.config';
import { db } from '@/db';
import { adminUsers } from '@/db/schema';
import { verifyPassword } from '@/lib/password';
import { isValidRole, normalizeEmail, normalizePermissions } from '@/lib/rbac';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';
import {
  checkLoginRateLimit,
  recordFailedLogin,
  clearLoginFailures,
} from '@/lib/login-rate-limit';

class DatabaseUnavailableError extends CredentialsSignin {
  code = 'db_unavailable';
}

class RateLimitedError extends CredentialsSignin {
  code = 'rate_limited';
}

const credentialsSchema = z.object({
  email: z.string().email().max(191),
  password: z.string().min(1).max(128),
});

function getClientIp(request: Request | undefined): string {
  if (!request) return 'unknown';
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: 'Email & Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(rawCredentials, request) {
        if (!isDatabaseConfigured()) {
          throw new DatabaseUnavailableError();
        }

        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const email = normalizeEmail(parsed.data.email);
        const password = parsed.data.password;
        const rateKey = `${email}:${getClientIp(request)}`;

        const limit = checkLoginRateLimit(rateKey);
        if (!limit.allowed) {
          throw new RateLimitedError();
        }

        let userRow;
        try {
          const rows = await db
            .select()
            .from(adminUsers)
            .where(eq(adminUsers.email, email))
            .limit(1);
          userRow = rows[0];
        } catch (error) {
          console.error('[auth] Failed to query admin user:', error);
          if (isDbUnavailableError(error)) {
            throw new DatabaseUnavailableError();
          }
          return null;
        }

        if (!userRow || !userRow.isActive) {
          recordFailedLogin(rateKey);
          return null;
        }

        const passwordValid = await verifyPassword(password, userRow.passwordHash);
        if (!passwordValid) {
          recordFailedLogin(rateKey);
          return null;
        }

        clearLoginFailures(rateKey);

        try {
          await db
            .update(adminUsers)
            .set({ lastLoginAt: new Date() })
            .where(eq(adminUsers.id, userRow.id));
        } catch (err) {
          console.error('[auth] Failed to update lastLoginAt:', err);
        }

        const role = isValidRole(userRow.role) ? userRow.role : 'viewer';
        const permissions = normalizePermissions(role, userRow.permissions);

        return {
          id: String(userRow.id),
          name: userRow.name,
          email: userRow.email,
          role,
          permissions,
          tokenVersion: userRow.tokenVersion,
          mustChangePassword: userRow.mustChangePassword,
        };
      },
    }),
  ],
});
