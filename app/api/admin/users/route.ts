import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { adminUsers } from '@/db/schema';
import { logAdminAudit, requireSuperAdmin } from '@/lib/api-guard';
import { isDbUnavailableError } from '@/lib/db-error';
import { hashPassword, validatePasswordStrength } from '@/lib/password';
import {
  ADMIN_ROLES,
  isValidRole,
  normalizeEmail,
  normalizePermissions,
  permissionMapSchema,
} from '@/lib/rbac';

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(191),
  password: z.string().min(1).max(128),
  role: z.enum(ADMIN_ROLES),
  permissions: permissionMapSchema.optional(),
  isActive: z.boolean().optional(),
  mustChangePassword: z.boolean().optional(),
});

export async function GET() {
  const authResult = await requireSuperAdmin();
  if (authResult.response) return authResult.response;

  try {
    const rows = await db
      .select({
        id: adminUsers.id,
        name: adminUsers.name,
        email: adminUsers.email,
        role: adminUsers.role,
        permissions: adminUsers.permissions,
        isActive: adminUsers.isActive,
        mustChangePassword: adminUsers.mustChangePassword,
        lastLoginAt: adminUsers.lastLoginAt,
        createdAt: adminUsers.createdAt,
        updatedAt: adminUsers.updatedAt,
      })
      .from(adminUsers)
      .orderBy(desc(adminUsers.createdAt));

    const safeUsers = rows.map((row) => {
      const role = isValidRole(row.role) ? row.role : 'viewer';
      return {
        ...row,
        role,
        permissions: normalizePermissions(role, row.permissions),
      };
    });

    return NextResponse.json({ success: true, data: safeUsers });
  } catch (error) {
    console.error('[api/admin/users] GET error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable', data: [] },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to fetch admin users' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authResult = await requireSuperAdmin();
  if (authResult.response) return authResult.response;
  const actor = authResult.admin;

  try {
    const body = await request.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid user details provided' },
        { status: 400 }
      );
    }

    const strength = validatePasswordStrength(parsed.data.password);
    if (!strength.ok) {
      return NextResponse.json({ success: false, error: strength.error }, { status: 400 });
    }

    const email = normalizeEmail(parsed.data.email);
    const existing = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, error: 'An admin account with this email already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const permissions = normalizePermissions(parsed.data.role, parsed.data.permissions);

    const inserted = await db.insert(adminUsers).values({
      name: parsed.data.name,
      email,
      passwordHash,
      role: parsed.data.role,
      permissions,
      isActive: parsed.data.isActive ?? true,
      mustChangePassword: parsed.data.mustChangePassword ?? false,
      tokenVersion: 1,
      createdById: actor.id,
    });

    const newId = inserted[0].insertId;

    await logAdminAudit({
      actorUserId: actor.id,
      targetUserId: newId,
      action: 'user.created',
      summary: `Created ${parsed.data.role} account for ${email}`,
    });

    return NextResponse.json({
      success: true,
      data: {
        id: newId,
        name: parsed.data.name,
        email,
        role: parsed.data.role,
        permissions,
        isActive: parsed.data.isActive ?? true,
        mustChangePassword: parsed.data.mustChangePassword ?? false,
      },
    });
  } catch (error) {
    console.error('[api/admin/users] POST error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to create admin user' }, { status: 500 });
  }
}
