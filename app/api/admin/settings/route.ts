import { NextResponse } from 'next/server';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { requireAdmin } from '@/lib/api-guard';
import { upsertSettingsPayload } from '@/lib/settings';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const { key, value } = upsertSettingsPayload(body);

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }

    await db.insert(settings)
      .values({ key, value })
      .onDuplicateKeyUpdate({
        set: { value, updatedAt: new Date() }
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
