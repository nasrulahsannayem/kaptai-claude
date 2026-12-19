import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requirePermission } from '@/lib/api-guard';
import { ALLOWED_SETTING_KEYS, sanitizeSiteSettings } from '@/lib/settings';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

// GET /api/config - Get site settings (public)
export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable', data: {} },
      { status: 503 }
    );
  }
  try {
    const allSettings = await db.select().from(settings);
    const configMap: Record<string, unknown> = {};
    for (const s of allSettings) {
      if (ALLOWED_SETTING_KEYS.has(s.key)) {
        configMap[s.key] = s.value;
      }
    }
    return NextResponse.json({ success: true, data: configMap });
  } catch (error: unknown) {
    console.error('[api/config] GET error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable', data: {} },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to load configuration' }, { status: 500 });
  }
}

// POST /api/config - Save site settings (settings:manage permission required)
export async function POST(request: Request) {
  const authCheck = await requirePermission('settings', 'manage');
  if (authCheck) return authCheck;

  try {
    const body = await request.json();
    const key = typeof body?.key === 'string' ? body.key.trim() : '';
    if (!ALLOWED_SETTING_KEYS.has(key)) {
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

    const existing = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, key)).limit(1);
    if (existing.length > 0) {
      await db.update(settings).set({ value: valueToStore, updatedAt: new Date() }).where(eq(settings.key, key));
    } else {
      await db.insert(settings).values({ key, value: valueToStore });
    }

    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('[api/config] POST error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to save configuration' }, { status: 500 });
  }
}
