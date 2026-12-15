import { NextResponse } from 'next/server';
import { db } from '@/db';
import { faqs } from '@/db/schema';
import { requireAdmin } from '@/lib/api-guard';
import { eq } from 'drizzle-orm';

export async function GET(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const { searchParams } = new URL(request.url);
    const cat = searchParams.get('cat');
    if (cat) {
      const rows = await db.select().from(faqs).where(eq(faqs.cat, cat));
      return NextResponse.json({ success: true, data: rows });
    }
    const rows = await db.select().from(faqs);
    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    console.error('[api/admin/faqs] GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch FAQs' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const { cat, faqId, qBn, qEn, aBn, aEn } = body;
    if (!cat || !qBn || !qEn || !aBn || !aEn) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const result = await db.insert(faqs).values({
      cat,
      faqId,
      qBn,
      qEn,
      aBn,
      aEn,
    }).returning({ id: faqs.id });

    return NextResponse.json({ success: true, data: result[0] });
  } catch (error: any) {
    console.error('[api/admin/faqs] POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create FAQ' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');

    // Parse body: expect faqId, cat, qBn, qEn, aBn, aEn
    const body = await request.json();
    const { faqId, cat, qBn, qEn, aBn, aEn } = body;

    if (!faqId || !cat || !qBn || !qEn || !aBn || !aEn) {
      return NextResponse.json({ success: false, error: 'Missing required fields: faqId, cat, qBn, qEn, aBn, aEn' }, { status: 400 });
    }

    const id = Number(idParam);
    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: 'Invalid ID format' }, { status: 400 });
    }

    const result = await db.update(faqs)
      .set({ cat, qBn, qEn, aBn, aEn })
      .where(eq(faqs.id, id))
      .returning({ id: faqs.id });

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: 'FAQ not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: result[0] });
  } catch (error: any) {
    console.error('[api/admin/faqs] PUT error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update FAQ' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    if (!idParam) {
      return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });
    }

    const id = Number(idParam);
    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: 'Invalid ID format' }, { status: 400 });
    }

    const result = await db.delete(faqs).where(eq(faqs.id, id));
    return NextResponse.json({ success: result.count > 0 });
  } catch (error: any) {
    console.error('[api/admin/faqs] DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete FAQ' }, { status: 500 });
  }
}

function inputToObject(body: any): Promise<{ faqId: string; cat: string; qBn: string; qEn: string; aBn: string; aEn: string }> {
  return Promise.resolve({ faqId: '', cat: '', qBn: '', qEn: '', aBn: '', aEn: '' });
}