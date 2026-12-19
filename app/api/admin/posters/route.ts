import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { posters } from '@/db/schema';
import { requirePermission } from '@/lib/api-guard';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

const posterSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(191)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  bn: z.string().trim().min(1).max(200),
  en: z.string().trim().min(1).max(200),
  hintBn: z.string().trim().max(500).default(''),
  hintEn: z.string().trim().max(500).default(''),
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

export async function GET() {
  const guard = await requirePermission('stays', 'view');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline([]);

  try {
    const rows = await db.select().from(posters).orderBy(asc(posters.id));
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    console.error('[api/admin/posters] GET error:', error);
    if (isDbUnavailableError(error)) return dbOffline([]);
    return NextResponse.json({ success: false, error: 'Failed to load posters' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requirePermission('stays', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = posterSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid poster fields' }, { status: 400 });
    }
    const { id: _ignore, ...data } = parsed.data;
    const result = await db.insert(posters).values(data);
    revalidatePath('/');
    return NextResponse.json({ success: true, data: { id: result[0].insertId } });
  } catch (error) {
    console.error('[api/admin/posters] POST error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to create poster' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const guard = await requirePermission('stays', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = posterSchema.safeParse(await request.json());
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ success: false, error: 'Missing or invalid poster id' }, { status: 400 });
    }
    const { id, ...data } = parsed.data;
    const result = await db.update(posters).set(data).where(eq(posters.id, id));
    if (result[0].affectedRows === 0) {
      return NextResponse.json({ success: false, error: 'Poster not found' }, { status: 404 });
    }
    revalidatePath('/');
    return NextResponse.json({ success: true, data: { id } });
  } catch (error) {
    console.error('[api/admin/posters] PUT error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to update poster' }, { status: 500 });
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
    const result = await db.delete(posters).where(eq(posters.id, id));
    revalidatePath('/');
    return NextResponse.json({ success: result[0].affectedRows > 0 });
  } catch (error) {
    console.error('[api/admin/posters] DELETE error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to delete poster' }, { status: 500 });
  }
}
