import { NextResponse } from 'next/server';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/api-guard';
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
      configMap[s.key] = s.value;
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

// POST /api/config - Save site settings (admin only)
export async function POST(request: Request) {
  const authCheck = await requireAdmin();
  if (authCheck) return authCheck;

  try {
    const body = await request.json();
    const { key, value } = body;

    if (!key || typeof key !== 'string') {
      return NextResponse.json({ success: false, error: 'Key is required' }, { status: 400 });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }

    const existing = await db.select().from(settings).where(eq(settings.key, key));

    if (existing.length > 0) {
      await db.update(settings)
        .set({ value, updatedAt: new Date() })
        .where(eq(settings.key, key));
    } else {
      await db.insert(settings).values({ key, value });
    }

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