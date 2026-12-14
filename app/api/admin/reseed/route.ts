import { NextResponse } from 'next/server';
import { db } from '@/db';
import { reseed } from '@/lib/reseed';
import { requireAdmin } from '@/lib/api-guard';
import { eq } from 'drizzle-orm';

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const plan = buildReseedPlan(body.seed);

    for (const { table, rows } of plan) {
      for (const row of rows) {
        await db.insert(Table(table)).values(row);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[api/admin/reseed] POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to reseed' }, { status: 500 });
  }
}