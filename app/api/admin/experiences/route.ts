import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { experiences } from '@/db/schema';
import { requirePermission } from '@/lib/api-guard';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

const experienceSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  photo: z.string().trim().min(1).max(200),
  icon: z.string().trim().min(1).max(64).default('waves'),
  bnTitle: z.string().trim().min(1).max(200),
  enTitle: z.string().trim().min(1).max(200),
  bnText: z.string().trim().min(1).max(1000),
  enText: z.string().trim().min(1).max(1000),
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
    const rows = await db.select().from(experiences).orderBy(asc(experiences.id));
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    console.error('[api/admin/experiences] GET error:', error);
    if (isDbUnavailableError(error)) return dbOffline([]);
    return NextResponse.json({ success: false, error: 'Failed to load experiences' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requirePermission('stays', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = experienceSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid experience fields' }, { status: 400 });
    }
    const { id: _ignore, ...data } = parsed.data;
    const result = await db.insert(experiences).values(data);
    revalidatePath('/');
    return NextResponse.json({ success: true, data: { id: result[0].insertId } });
  } catch (error) {
    console.error('[api/admin/experiences] POST error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to create experience' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const guard = await requirePermission('stays', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = experienceSchema.safeParse(await request.json());
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ success: false, error: 'Missing or invalid experience id' }, { status: 400 });
    }
    const { id, ...data } = parsed.data;
    const result = await db.update(experiences).set(data).where(eq(experiences.id, id));
    if (result[0].affectedRows === 0) {
      return NextResponse.json({ success: false, error: 'Experience not found' }, { status: 404 });
    }
    revalidatePath('/');
    return NextResponse.json({ success: true, data: { id } });
  } catch (error) {
    console.error('[api/admin/experiences] PUT error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to update experience' }, { status: 500 });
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
    const result = await db.delete(experiences).where(eq(experiences.id, id));
    revalidatePath('/');
    return NextResponse.json({ success: result[0].affectedRows > 0 });
  } catch (error) {
    console.error('[api/admin/experiences] DELETE error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to delete experience' }, { status: 500 });
  }
}
