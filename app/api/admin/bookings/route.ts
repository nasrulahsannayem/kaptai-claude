import { NextResponse } from 'next/server';
import { db } from '@/db';
import { bookings } from '@/db/schema';
import { requireAdmin } from '@/lib/api-guard';
import { normalizeBookingId, normalizeStatus } from '@/lib/booking-status';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';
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

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }

    await db.update(bookings)
      .set({ status })
      .where(eq(bookings.id, input.id));

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('[api/admin/bookings] PUT error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to update booking' }, { status: 500 });
  }
}