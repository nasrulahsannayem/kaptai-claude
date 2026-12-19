import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { meals } from '@/db/schema';
import { requirePermission } from '@/lib/api-guard';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';

const mealSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  icon: z.string().trim().min(1).max(64).default('clock'),
  bnTitle: z.string().trim().min(1).max(200),
  enTitle: z.string().trim().min(1).max(200),
  bnTime: z.string().trim().min(1).max(200),
  enTime: z.string().trim().min(1).max(200),
  bnMenu: z.string().trim().min(1).max(1000),
  enMenu: z.string().trim().min(1).max(1000),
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
  const guard = await requirePermission('meals', 'view');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline([]);

  try {
    const rows = await db.select().from(meals).orderBy(asc(meals.id));
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    console.error('[api/admin/meals] GET error:', error);
    if (isDbUnavailableError(error)) return dbOffline([]);
    return NextResponse.json({ success: false, error: 'Failed to fetch meals' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requirePermission('meals', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = mealSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid meal fields', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { id: _ignore, ...data } = parsed.data;
    const result = await db.insert(meals).values(data);
    revalidatePath('/');

    return NextResponse.json({ success: true, data: { id: result[0].insertId } });
  } catch (error) {
    console.error('[api/admin/meals] POST error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to create meal' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const guard = await requirePermission('meals', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = mealSchema.safeParse(await request.json());
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { success: false, error: !parsed.success ? 'Invalid meal payload' : 'Missing meal id' },
        { status: 400 }
      );
    }

    const { id, ...data } = parsed.data;
    const result = await db.update(meals).set(data).where(eq(meals.id, id));
    if (result[0].affectedRows === 0) {
      return NextResponse.json({ success: false, error: 'Meal not found' }, { status: 404 });
    }
    revalidatePath('/');

    return NextResponse.json({ success: true, data: { id } });
  } catch (error) {
    console.error('[api/admin/meals] PUT error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to update meal' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const guard = await requirePermission('meals', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const id = Number(new URL(request.url).searchParams.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid id' }, { status: 400 });
    }

    const result = await db.delete(meals).where(eq(meals.id, id));
    revalidatePath('/');
    return NextResponse.json({ success: result[0].affectedRows > 0 });
  } catch (error) {
    console.error('[api/admin/meals] DELETE error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to delete meal' }, { status: 500 });
  }
}
