import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { stays, stayUnits } from '@/db/schema';
import { requirePermission } from '@/lib/api-guard';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

const stayUnitSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  stayId: z.coerce.number().int().positive(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(191)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  nameBn: z.string().trim().min(1).max(200),
  nameEn: z.string().trim().min(1).max(200),
  photos: z.array(z.string().trim().min(1)).default([]),
  capBn: z.string().trim().max(200).nullable().optional(),
  capEn: z.string().trim().max(200).nullable().optional(),
});

function dbOffline(data?: unknown) {
  return NextResponse.json(
    {
      success: false,
      code: 'DB_UNAVAILABLE',
      error: 'Database is currently unavailable',
      ...(data !== undefined ? { data } : {}),
    },
    { status: 503 }
  );
}

async function revalidateUnitPages(stayId?: number | null) {
  revalidatePath('/');
  if (stayId) {
    const [stayRow] = await db
      .select({ slug: stays.slug })
      .from(stays)
      .where(eq(stays.id, stayId))
      .limit(1);
    if (stayRow?.slug) revalidatePath(`/stays/${stayRow.slug}`);
  }
}

export async function GET() {
  const guard = await requirePermission('stays', 'view');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline([]);

  try {
    const rows = await db.select().from(stayUnits).orderBy(asc(stayUnits.id));
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    console.error('[api/admin/stay-units] GET error:', error);
    if (isDbUnavailableError(error)) return dbOffline([]);
    return NextResponse.json({ success: false, error: 'Failed to load stay units' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requirePermission('stays', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = stayUnitSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid stay unit fields', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { id: _ignore, ...data } = parsed.data;
    const result = await db.insert(stayUnits).values({
      stayId: data.stayId,
      slug: data.slug,
      nameBn: data.nameBn,
      nameEn: data.nameEn,
      photos: data.photos,
      capBn: data.capBn ?? null,
      capEn: data.capEn ?? null,
    });
    await revalidateUnitPages(data.stayId);
    return NextResponse.json({ success: true, data: { id: result[0].insertId } });
  } catch (error) {
    console.error('[api/admin/stay-units] POST error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to create stay unit' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const guard = await requirePermission('stays', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = stayUnitSchema.safeParse(await request.json());
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid stay unit id' },
        { status: 400 }
      );
    }

    const { id, ...data } = parsed.data;
    const result = await db
      .update(stayUnits)
      .set({
        stayId: data.stayId,
        slug: data.slug,
        nameBn: data.nameBn,
        nameEn: data.nameEn,
        photos: data.photos,
        capBn: data.capBn ?? null,
        capEn: data.capEn ?? null,
      })
      .where(eq(stayUnits.id, id));

    if (result[0].affectedRows === 0) {
      return NextResponse.json({ success: false, error: 'Stay unit not found' }, { status: 404 });
    }
    await revalidateUnitPages(data.stayId);
    return NextResponse.json({ success: true, data: { id } });
  } catch (error) {
    console.error('[api/admin/stay-units] PUT error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to update stay unit' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const guard = await requirePermission('stays', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const id = Number(new URL(request.url).searchParams.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid id' }, { status: 400 });
    }
    const [existing] = await db
      .select({ stayId: stayUnits.stayId })
      .from(stayUnits)
      .where(eq(stayUnits.id, id))
      .limit(1);
    const result = await db.delete(stayUnits).where(eq(stayUnits.id, id));
    await revalidateUnitPages(existing?.stayId);
    return NextResponse.json({ success: result[0].affectedRows > 0 });
  } catch (error) {
    console.error('[api/admin/stay-units] DELETE error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to delete stay unit' }, { status: 500 });
  }
}
