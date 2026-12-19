import { NextResponse } from 'next/server';
import { and, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { adminUsers } from '@/db/schema';
import { logAdminAudit, requireAuthenticatedAdmin } from '@/lib/api-guard';
import { isDbUnavailableError } from '@/lib/db-error';
import { hashPassword, validatePasswordStrength, verifyPassword } from '@/lib/password';
import { normalizeEmail } from '@/lib/rbac';

const updateAccountSchema = z.object({
  mode: z.enum(['profile', 'email', 'password']),
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().max(191).optional(),
  currentPassword: z.string().min(1).max(128).optional(),
  newPassword: z.string().min(1).max(128).optional(),
});

export async function GET() {
  const authResult = await requireAuthenticatedAdmin();
  if (authResult.response) return authResult.response;

  return NextResponse.json({
    success: true,
    data: {
      id: authResult.admin.id,
      name: authResult.admin.name,
      email: authResult.admin.email,
      role: authResult.admin.role,
      permissions: authResult.admin.permissions,
      mustChangePassword: authResult.admin.mustChangePassword,
    },
  });
}

export async function PATCH(request: Request) {
  const authResult = await requireAuthenticatedAdmin();
  if (authResult.response) return authResult.response;
  const actor = authResult.admin;

  try {
    const body = await request.json();
    const parsed = updateAccountSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input data' },
        { status: 400 }
      );
    }

    const { mode, name, email, currentPassword, newPassword } = parsed.data;

    if (mode === 'profile') {
      if (!name) {
        return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
      }
      await db
        .update(adminUsers)
        .set({ name, updatedAt: new Date() })
        .where(eq(adminUsers.id, actor.id));

      await logAdminAudit({
        actorUserId: actor.id,
        targetUserId: actor.id,
        action: 'self.profile_updated',
        summary: `Updated display name to ${name}`,
      });

      return NextResponse.json({ success: true, data: { name } });
    }

    // Email and password changes strictly require verifying current password
    if (!currentPassword) {
      return NextResponse.json(
        { success: false, error: 'Current password is required' },
        { status: 400 }
      );
    }

    const rows = await db
      .select({
        id: adminUsers.id,
        passwordHash: adminUsers.passwordHash,
        email: adminUsers.email,
        tokenVersion: adminUsers.tokenVersion,
      })
      .from(adminUsers)
      .where(eq(adminUsers.id, actor.id))
      .limit(1);

    const currentRow = rows[0];
    if (!currentRow) {
      return NextResponse.json({ success: false, error: 'Account not found' }, { status: 404 });
    }

    const matches = await verifyPassword(currentPassword, currentRow.passwordHash);
    if (!matches) {
      return NextResponse.json(
        { success: false, error: 'Current password is incorrect' },
        { status: 403 }
      );
    }

    if (mode === 'email') {
      if (!email) {
        return NextResponse.json({ success: false, error: 'New email is required' }, { status: 400 });
      }
      const nextEmail = normalizeEmail(email);
      if (nextEmail === currentRow.email) {
        return NextResponse.json(
          { success: false, error: 'New email matches your current email' },
          { status: 400 }
        );
      }

      const duplicate = await db
        .select({ id: adminUsers.id })
        .from(adminUsers)
        .where(and(eq(adminUsers.email, nextEmail), ne(adminUsers.id, actor.id)))
        .limit(1);

      if (duplicate.length > 0) {
        return NextResponse.json(
          { success: false, error: 'Another admin account already uses this email' },
          { status: 409 }
        );
      }

      const nextTokenVersion = currentRow.tokenVersion + 1;
      await db
        .update(adminUsers)
        .set({ email: nextEmail, tokenVersion: nextTokenVersion, updatedAt: new Date() })
        .where(eq(adminUsers.id, actor.id));

      await logAdminAudit({
        actorUserId: actor.id,
        targetUserId: actor.id,
        action: 'self.email_changed',
        summary: `Changed own email from ${currentRow.email} to ${nextEmail}`,
      });

      return NextResponse.json({
        success: true,
        requireReauth: true,
        data: { email: nextEmail, tokenVersion: nextTokenVersion },
      });
    }

    // mode === 'password'
    if (!newPassword) {
      return NextResponse.json({ success: false, error: 'New password is required' }, { status: 400 });
    }
    const strength = validatePasswordStrength(newPassword);
    if (!strength.ok) {
      return NextResponse.json({ success: false, error: strength.error }, { status: 400 });
    }
    if (newPassword === currentPassword) {
      return NextResponse.json(
        { success: false, error: 'New password must be different from current password' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(newPassword);
    const nextTokenVersion = currentRow.tokenVersion + 1;

    await db
      .update(adminUsers)
      .set({
        passwordHash,
        tokenVersion: nextTokenVersion,
        mustChangePassword: false,
        updatedAt: new Date(),
      })
      .where(eq(adminUsers.id, actor.id));

    await logAdminAudit({
      actorUserId: actor.id,
      targetUserId: actor.id,
      action: 'self.password_changed',
      summary: 'Changed own password',
    });

    return NextResponse.json({
      success: true,
      requireReauth: true,
      data: { tokenVersion: nextTokenVersion },
    });
  } catch (error) {
    console.error('[api/admin/account] PATCH error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to update account' }, { status: 500 });
  }
}
