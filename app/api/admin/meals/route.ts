import { NextResponse } from 'next/server';
import { db } from '@/db';
import { meals } from '@/db/schema';
import { requireAdmin } from '@/lib/api-guard';
import { eq } from 'drizzle-orm';

export async function GET(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const rows = await db.select().from(meals);
    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    console.error('[api/admin/meals] GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch meals' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const { icon, bnTitle, enTitle, bnTime, enTime, bnMenu, enMenu } = body;

    if (!icon || !bnTitle || !enTitle || !bnTime || !enTime || !bnMenu || !enMenu) {
      return NextResponse.json({ success: false, error: 'Missing required fields: icon, bnTitle, enTitle, bnTime, enTime, bnMenu, enMenu' }, { status: 400 });
    }

    const result = await db.insert(meals).values({
      icon,
      bnTitle,
      enTitle,
      bnTime,
      enTime,
      bnMenu,
      enMenu,
    });

    return NextResponse.json({ success: true, data: { id: result[0].insertId } });
  } catch (error: any) {
    console.error('[api/admin/meals] POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create meal' }, { status: 500 });
  }
}
