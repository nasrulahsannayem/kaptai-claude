import { NextResponse } from 'next/server';
import { db } from '@/db';
import { stays, stayUnits } from '@/db/schema';
import { asc, and, eq, notInArray } from 'drizzle-orm';
import { requireAdmin } from '@/lib/api-guard';

export async function GET() {
  const guardResult = await requireAdmin();
  if (guardResult) return guardResult;

  const stayRows = await db.select().from(stays).orderBy(asc(stays.id));
  const unitsRows = await db.select().from(stayUnits);

  const grouped = stayRows.map((s: any) => ({
    ...s,
    units: unitsRows.filter((u: any) => u.stayId === s.id),
  }));

  return NextResponse.json({ success: true, data: grouped });
}

export async function POST(request: Request) {
  const guardResult = await requireAdmin();
  if (guardResult) return guardResult;

  const body = await request.json();
  const { units, ...stayData } = body;

  if (!stayData.slug || !stayData.nameBn || !stayData.nameEn) {
    return NextResponse.json(
      { success: false, error: 'Missing required fields' },
      { status: 400 },
    );
  }

  const createdStay = await db.insert(stays).values(stayData);
  const createdId = createdStay[0].insertId;

  if (Array.isArray(units) && units.length) {
    const insertableUnits = units.map((u: any) => ({
      ...u,
      stayId: createdId,
    }));
    await db.insert(stayUnits).values(insertableUnits);
  }

  return NextResponse.json({ success: true, id: createdId });
}

export async function PUT(request: Request) {
  const guardResult = await requireAdmin();
  if (guardResult) return guardResult;

  const body = await request.json();
  const { units, id, ...stayData } = body;
  if (!id) {
    return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });
  }

  const existing = await db.select().from(stays).where(eq(stays.id, id));
  if (existing.length === 0) {
    return NextResponse.json({ success: false, error: 'Stay not found' }, { status: 404 });
  }

  await db.update(stays).set(stayData).where(eq(stays.id, id));

  if (Array.isArray(units)) {
    const keepIds = units.map((u: any) => u.id).filter(Boolean);
    if (keepIds.length) {
      await db
        .delete(stayUnits)
        .where(and(eq(stayUnits.stayId, id), notInArray(stayUnits.id, keepIds)));
    } else {
      await db.delete(stayUnits).where(eq(stayUnits.stayId, id));
    }

    for (const u of units) {
      if (u.id) {
        await db.update(stayUnits).set(u).where(eq(stayUnits.id, u.id));
      } else {
        await db.insert(stayUnits).values({ ...u, stayId: id });
      }
    }
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const guardResult = await requireAdmin();
  if (guardResult) return guardResult;

  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });
  }

  await db.delete(stayUnits).where(eq(stayUnits.stayId, parseInt(id)));
  await db.delete(stays).where(eq(stays.id, parseInt(id)));

  return NextResponse.json({ success: true });
}
