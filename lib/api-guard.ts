import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { auth } from '@/auth';
import { db } from '@/db';
import { adminAuditLogs, adminUsers } from '@/db/schema';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';
import {
  hasPermission,
  isValidRole,
  normalizePermissions,
  type AdminModule,
  type AdminRole,
  type PermissionAction,
  type PermissionMap,
} from '@/lib/rbac';

export interface ActiveAdmin {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  permissions: PermissionMap;
  tokenVersion: number;
  mustChangePassword: boolean;
  isActive: boolean;
}

export type AdminResolution =
  | { status: 'ok'; admin: ActiveAdmin }
  | { status: 'unauthenticated' }
  | { status: 'db_unavailable' };

/**
 * Authoritative Node-side lookup of the currently logged-in admin against MySQL.
 * Verifies account exists, isActive === true, and JWT tokenVersion matches DB so
 * password resets, email changes, role changes, and deactivations take effect immediately.
 */
export async function resolveCurrentAdmin(): Promise<AdminResolution> {
  const session = await auth();
  const rawId = session?.user?.id;
  const uid = rawId ? Number(rawId) : NaN;
  const tokenVersion = session?.user?.tokenVersion;

  if (!Number.isFinite(uid) || uid <= 0 || typeof tokenVersion !== 'number') {
    return { status: 'unauthenticated' };
  }

  if (!isDatabaseConfigured()) {
    return { status: 'db_unavailable' };
  }

  try {
    const rows = await db
      .select({
        id: adminUsers.id,
        name: adminUsers.name,
        email: adminUsers.email,
        role: adminUsers.role,
        permissions: adminUsers.permissions,
        isActive: adminUsers.isActive,
        tokenVersion: adminUsers.tokenVersion,
        mustChangePassword: adminUsers.mustChangePassword,
      })
      .from(adminUsers)
      .where(eq(adminUsers.id, uid))
      .limit(1);

    const row = rows[0];
    if (!row || !row.isActive || row.tokenVersion !== tokenVersion) {
      return { status: 'unauthenticated' };
    }

    const role: AdminRole = isValidRole(row.role) ? row.role : 'viewer';
    return {
      status: 'ok',
      admin: {
        id: row.id,
        name: row.name,
        email: row.email,
        role,
        permissions: normalizePermissions(role, row.permissions),
        tokenVersion: row.tokenVersion,
        mustChangePassword: row.mustChangePassword,
        isActive: row.isActive,
      },
    };
  } catch (error) {
    console.error('[api-guard] Failed to verify active admin:', error);
    if (isDbUnavailableError(error)) {
      return { status: 'db_unavailable' };
    }
    return { status: 'unauthenticated' };
  }
}

export async function getCurrentAdmin(): Promise<ActiveAdmin | null> {
  const res = await resolveCurrentAdmin();
  return res.status === 'ok' ? res.admin : null;
}

export async function requireAuthenticatedAdmin(): Promise<
  { admin: ActiveAdmin; response: null } | { admin: null; response: NextResponse }
> {
  const res = await resolveCurrentAdmin();
  if (res.status === 'db_unavailable') {
    return {
      admin: null,
      response: NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      ),
    };
  }
  if (res.status !== 'ok') {
    return {
      admin: null,
      response: NextResponse.json(
        { success: false, error: 'Unauthorized: please sign in again' },
        { status: 401 }
      ),
    };
  }
  return { admin: res.admin, response: null };
}

export async function requirePermission(
  mod: AdminModule,
  action: PermissionAction = 'view'
): Promise<NextResponse | null> {
  const authResult = await requireAuthenticatedAdmin();
  if (authResult.response) return authResult.response;

  if (!hasPermission(authResult.admin.role, authResult.admin.permissions, mod, action)) {
    return NextResponse.json(
      { success: false, code: 'FORBIDDEN', error: 'Forbidden: insufficient permissions' },
      { status: 403 }
    );
  }
  return null;
}

export async function requireSuperAdmin(): Promise<
  { admin: ActiveAdmin; response: null } | { admin: null; response: NextResponse }
> {
  const authResult = await requireAuthenticatedAdmin();
  if (authResult.response) return authResult;

  if (authResult.admin.role !== 'super_admin') {
    return {
      admin: null,
      response: NextResponse.json(
        { success: false, code: 'FORBIDDEN', error: 'Forbidden: Super Admin access required' },
        { status: 403 }
      ),
    };
  }
  return authResult;
}

/** Backwards-compatible wrapper for callers checking basic admin authentication. */
export async function requireAdmin(): Promise<NextResponse | null> {
  const authResult = await requireAuthenticatedAdmin();
  return authResult.response;
}

export async function logAdminAudit(entry: {
  actorUserId: number;
  targetUserId?: number | null;
  action: string;
  summary: string;
}): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    await db.insert(adminAuditLogs).values({
      actorUserId: entry.actorUserId,
      targetUserId: entry.targetUserId ?? null,
      action: entry.action.slice(0, 64),
      summary: entry.summary.slice(0, 255),
    });
  } catch (err) {
    console.error('[audit] Failed to write admin audit log:', err);
  }
}
