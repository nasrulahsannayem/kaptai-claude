import { NextResponse } from 'next/server';
import { db } from '@/db';
import { meals } from '@/db/schema';
import { requireAdmin } from '@/lib/api-guard';
import { eq } from 'drizzle-orm';

export async function GET(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    if (category) {
      const rows = await db.select().from(meals).where(eq(meals.category, category));
      return NextResponse.json({ success: true, data: rows });
    }
    const rows = await db.select().from(meals);
    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    console.error('[api/admin/meals] GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch meals' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const body = await request.json();
    const { name, category, price, descriptionBn, descriptionEn, image } = body;

    if (!name || !category) {
      return NextResponse.json({ success: false, error: 'Missing required fields: name, category' }, { status: 400 });
    }

    const result = await db.insert(meals).values({
      name,
      category,
      price,
      descriptionBn,
      descriptionEn,
      image,
    }).returning({ id: meals.id });

    return NextResponse.json({ success: true, data: result[0] });
  } catch (error: any) {
    console.error('[api/admin/meals] POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create meal' }, { status: 500 });
  }
}