import { NextResponse } from 'next/server';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { buildReseedPlan } from '@/lib/reseed';
import { requireAdmin } from '@/lib/api-guard';

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const plan = buildReseedPlan(body.seed);

    for (const { table, rows } of plan) {
      const targetTable = (schema as Record<string, unknown>)[table];
      if (!targetTable) continue;
      for (const row of rows) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await db.insert(targetTable as any).values(row as any);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[api/admin/reseed] POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to reseed' }, { status: 500 });
  }
}