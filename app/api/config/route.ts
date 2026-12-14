import { NextResponse } from 'next/server';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/api-guard';

// GET /api/config - Get site settings (public)
export async function GET() {
  try {
    const allSettings = await db.select().from(settings);
    const configMap: Record<string, any> = {};
    for (const s of allSettings) {
      configMap[s.key] = s.value;
    }
    return NextResponse.json({ success: true, data: configMap });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/config - Save site settings (admin only)
export async function POST(request: Request) {
  const authCheck = await requireAdmin();
  if (authCheck) return authCheck;

  try {
    const body = await request.json();
    const { key, value } = body;

    if (!key) {
      return NextResponse.json({ success: false, error: 'Key is required' }, { status: 400 });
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
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}