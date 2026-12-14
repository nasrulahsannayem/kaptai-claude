import { NextResponse } from 'next/server';
import { db } from '@/db';
import { bookings } from '@/db/schema';
import { requireAdmin } from '@/lib/api-guard';
import { normalizeBookingId, normalizeStatus } from '@/lib/booking-status';
import { eq } from 'drizzle-orm';

export async function PUT(request: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;

  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    const input = normalizeBookingId(idParam);
    if ('error' in input) return NextResponse.json({ success: false, error: input.error }, { status: 400 });

    const body = await request.json();
    const status = normalizeStatus(body.status);

    await db.update(bookings)
      .set({ status })
      .where(eq(bookings.id, input.id));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[api/admin/bookings] PUT error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update booking' }, { status: 500 });
  }
}