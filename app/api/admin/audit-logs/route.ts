import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { adminAuditLogs, adminUsers } from '@/db/schema';
import { requireSuperAdmin } from '@/lib/api-guard';
import { isDbUnavailableError } from '@/lib/db-error';

export async function GET() {
  const authResult = await requireSuperAdmin();
  if (authResult.response) return authResult.response;

  try {
    const rows = await db
      .select({
        id: adminAuditLogs.id,
        action: adminAuditLogs.action,
        summary: adminAuditLogs.summary,
        createdAt: adminAuditLogs.createdAt,
        actorEmail: adminUsers.email,
      })
      .from(adminAuditLogs)
      .leftJoin(adminUsers, eq(adminAuditLogs.actorUserId, adminUsers.id))
      .orderBy(desc(adminAuditLogs.createdAt))
      .limit(40);

    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    console.error('[api/admin/audit-logs] GET error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable', data: [] },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to load audit logs' }, { status: 500 });
  }
}
