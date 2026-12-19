import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { logAdminAudit, requireAuthenticatedAdmin } from '@/lib/api-guard';
import { ALLOWED_SETTING_KEYS, sanitizeSiteSettings } from '@/lib/settings';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';
import { hasPermission } from '@/lib/rbac';

export async function POST(request: Request) {
  const authResult = await requireAuthenticatedAdmin();
  if (authResult.response) return authResult.response;
  if (!hasPermission(authResult.admin.role, authResult.admin.permissions, 'settings', 'manage')) {
    return NextResponse.json(
      { success: false, code: 'FORBIDDEN', error: 'Forbidden: insufficient permissions' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const rawKey = typeof body?.key === 'string' ? body.key.trim() : '';
    const key = ALLOWED_SETTING_KEYS.has(rawKey) ? rawKey : '';

    if (!key) {
      return NextResponse.json({ success: false, error: 'Invalid settings key' }, { status: 400 });
    }

    let valueToStore: unknown = body.value;
    if (key === 'site') {
      const sanitized = sanitizeSiteSettings(body.value);
      if (!sanitized.ok) {
        return NextResponse.json({ success: false, error: sanitized.error }, { status: 400 });
      }
      valueToStore = sanitized.value;
    } else if (valueToStore === undefined || valueToStore === null || typeof valueToStore !== 'object') {
      return NextResponse.json({ success: false, error: 'Invalid settings value' }, { status: 400 });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }

    await db
      .insert(settings)
      .values({ key, value: valueToStore })
      .onDuplicateKeyUpdate({
        set: { value: valueToStore, updatedAt: new Date() },
      });

    revalidatePath('/');
    await logAdminAudit({
      actorUserId: authResult.admin.id,
      action: 'settings_updated',
      summary: `Updated settings key "${key}"`,
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('[api/admin/settings] POST error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to update settings' }, { status: 500 });
  }
}
