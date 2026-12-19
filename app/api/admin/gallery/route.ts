import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { gallery } from '@/db/schema';
import { requirePermission } from '@/lib/api-guard';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

const gallerySchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  key: z.string().trim().min(1).max(191),
  cat: z.string().trim().min(1).max(64),
  captionBn: z.string().trim().max(500).nullable().optional(),
  captionEn: z.string().trim().max(500).nullable().optional(),
  displayOrder: z.coerce.number().int().min(0).max(10000).default(0),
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

export async function GET(request: Request) {
  const guard = await requirePermission('gallery', 'view');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline([]);

  try {
    const { searchParams } = new URL(request.url);
    const cat = searchParams.get('cat');
    const rows = cat
      ? await db.select().from(gallery).where(eq(gallery.cat, cat)).orderBy(asc(gallery.displayOrder), asc(gallery.id))
      : await db.select().from(gallery).orderBy(asc(gallery.displayOrder), asc(gallery.id));
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    console.error('[api/admin/gallery] GET error:', error);
    if (isDbUnavailableError(error)) return dbOffline([]);
    return NextResponse.json({ success: false, error: 'Failed to fetch gallery' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requirePermission('gallery', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = gallerySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Missing or invalid fields' }, { status: 400 });
    }

    const result = await db.insert(gallery).values({
      key: parsed.data.key,
      cat: parsed.data.cat,
      captionBn: parsed.data.captionBn ?? null,
      captionEn: parsed.data.captionEn ?? null,
      displayOrder: parsed.data.displayOrder,
    });
    revalidatePath('/');

    return NextResponse.json({ success: true, data: { id: result[0].insertId } });
  } catch (error) {
    console.error('[api/admin/gallery] POST error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to create gallery item' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const guard = await requirePermission('gallery', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = gallerySchema.safeParse(await request.json());
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ success: false, error: 'Missing required fields: id, key, cat' }, { status: 400 });
    }

    const { id, key, cat, captionBn, captionEn, displayOrder } = parsed.data;
    const result = await db
      .update(gallery)
      .set({ key, cat, captionBn: captionBn ?? null, captionEn: captionEn ?? null, displayOrder })
      .where(eq(gallery.id, id));

    if (result[0].affectedRows === 0) {
      return NextResponse.json({ success: false, error: 'Gallery item not found' }, { status: 404 });
    }
    revalidatePath('/');

    return NextResponse.json({ success: true, data: { id } });
  } catch (error) {
    console.error('[api/admin/gallery] PUT error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to update gallery item' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const guard = await requirePermission('gallery', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const numericId = Number(new URL(request.url).searchParams.get('id'));
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid id' }, { status: 400 });
    }

    const result = await db.delete(gallery).where(eq(gallery.id, numericId));
    revalidatePath('/');
    return NextResponse.json({ success: result[0].affectedRows > 0 });
  } catch (error) {
    console.error('[api/admin/gallery] DELETE error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to delete gallery item' }, { status: 500 });
  }
}
