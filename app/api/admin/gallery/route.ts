import { NextResponse } from 'next/server';
import { db } from '@/db';
import { gallery } from '@/db/schema';
import { requireAdmin } from '@/lib/api-guard';
import { eq } from 'drizzle-orm';

export async function GET(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const { searchParams } = new URL(request.url);
    const cat = searchParams.get('cat');
    if (cat) {
      const rows = await db.select().from(gallery).where(eq(gallery.cat, cat));
      return NextResponse.json({ success: true, data: rows });
    }
    const rows = await db.select().from(gallery);
    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    console.error('[api/admin/gallery] GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch gallery' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const { key, cat, captionBn, captionEn } = body;

    if (!key || !cat) {
      return NextResponse.json({ success: false, error: 'Missing required fields: key, cat' }, { status: 400 });
    }

    const result = await db.insert(gallery).values({
      key,
      cat,
      captionBn,
      captionEn,
    }).returning({ id: gallery.id });

    return NextResponse.json({ success: true, data: result[0] });
  } catch (error: any) {
    console.error('[api/admin/gallery] POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create gallery item' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const { id, key, cat, captionBn, captionEn } = body;

    if (!id || !key) {
      return NextResponse.json({ success: false, error: 'Missing required fields: id, key' }, { status: 400 });
    }

    const result = await db.update(gallery)
      .set({ key, cat, captionBn, captionEn })
      .where(eq(gallery.id, id))
      .returning({ id: gallery.id });

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: 'Gallery item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: result[0] });
  } catch (error: any) {
    console.error('[api/admin/gallery] PUT error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update gallery item' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });
    }

    const result = await db.delete(gallery).where(eq(gallery.id, id));
    return NextResponse.json({ success: result.count > 0 });
  } catch (error: any) {
    console.error('[api/admin/gallery] DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete gallery item' }, { status: 500 });
  }
}