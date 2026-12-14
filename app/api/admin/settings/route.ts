import { NextResponse } from 'next/server';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { requireAdmin } from '@/lib/api-guard';
import { upsertSettingsPayload } from '@/lib/settings';
import { eq } from 'drizzle-orm';

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const { key, value } = upsertSettingsPayload(body);

    await db.insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value, updatedAt: new Date() }
      });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[api/admin/settings] POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update settings' }, { status: 500 });
  }
}
