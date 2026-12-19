import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { faqs } from '@/db/schema';
import { requirePermission } from '@/lib/api-guard';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';
import { sanitizeFaqHtml } from '@/lib/safe-html';

const faqSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  faqId: z.string().trim().min(1).max(191),
  cat: z.string().trim().min(1).max(64),
  qBn: z.string().trim().min(1).max(500),
  qEn: z.string().trim().min(1).max(500),
  aBn: z.string().trim().min(1).max(5000),
  aEn: z.string().trim().min(1).max(5000),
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
  const guard = await requirePermission('faqs', 'view');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline([]);

  try {
    const { searchParams } = new URL(request.url);
    const cat = searchParams.get('cat');
    const rows = cat
      ? await db.select().from(faqs).where(eq(faqs.cat, cat)).orderBy(asc(faqs.id))
      : await db.select().from(faqs).orderBy(asc(faqs.id));
    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    console.error('[api/admin/faqs] GET error:', error);
    if (isDbUnavailableError(error)) return dbOffline([]);
    return NextResponse.json({ success: false, error: 'Failed to fetch FAQs' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requirePermission('faqs', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const parsed = faqSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Missing or invalid FAQ fields' }, { status: 400 });
    }

    const result = await db.insert(faqs).values({
      cat: parsed.data.cat,
      faqId: parsed.data.faqId,
      qBn: parsed.data.qBn,
      qEn: parsed.data.qEn,
      aBn: sanitizeFaqHtml(parsed.data.aBn),
      aEn: sanitizeFaqHtml(parsed.data.aEn),
    });
    revalidatePath('/');

    return NextResponse.json({ success: true, data: { id: result[0].insertId } });
  } catch (error) {
    console.error('[api/admin/faqs] POST error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to create FAQ' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const guard = await requirePermission('faqs', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    const parsed = faqSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Missing or invalid FAQ fields' }, { status: 400 });
    }

    const id = Number(idParam ?? parsed.data.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid ID format' }, { status: 400 });
    }

    const result = await db
      .update(faqs)
      .set({
        faqId: parsed.data.faqId,
        cat: parsed.data.cat,
        qBn: parsed.data.qBn,
        qEn: parsed.data.qEn,
        aBn: sanitizeFaqHtml(parsed.data.aBn),
        aEn: sanitizeFaqHtml(parsed.data.aEn),
      })
      .where(eq(faqs.id, id));

    if (result[0].affectedRows === 0) {
      return NextResponse.json({ success: false, error: 'FAQ not found' }, { status: 404 });
    }
    revalidatePath('/');

    return NextResponse.json({ success: true, data: { id } });
  } catch (error) {
    console.error('[api/admin/faqs] PUT error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to update FAQ' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const guard = await requirePermission('faqs', 'manage');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const id = Number(new URL(request.url).searchParams.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ success: false, error: 'Invalid ID format' }, { status: 400 });
    }

    const result = await db.delete(faqs).where(eq(faqs.id, id));
    revalidatePath('/');
    return NextResponse.json({ success: result[0].affectedRows > 0 });
  } catch (error) {
    console.error('[api/admin/faqs] DELETE error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to delete FAQ' }, { status: 500 });
  }
}
