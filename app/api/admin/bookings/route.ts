import { NextResponse } from 'next/server';
import { z } from 'zod';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { bookings } from '@/db/schema';
import { logAdminAudit, requireAuthenticatedAdmin, requirePermission } from '@/lib/api-guard';
import { normalizeBookingId, normalizeStatus } from '@/lib/booking-status';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';
import { hasPermission } from '@/lib/rbac';

const updateBookingSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  status: z.string().min(1).max(50).optional(),
  room: z.string().trim().max(255).optional(),
  amount: z.coerce.number().min(0).max(10000000).optional(),
  discount: z.coerce.number().min(0).max(10000000).optional(),
  paidAmount: z.coerce.number().min(0).max(10000000).optional(),
  trxId: z.string().trim().max(100).nullable().optional(),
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
  const guard = await requirePermission('bookings', 'view');
  if (guard) return guard;
  if (!isDatabaseConfigured()) return dbOffline([]);

  try {
    const { searchParams } = new URL(request.url);
    const limitParam = Number(searchParams.get('limit') ?? '200');
    const limit = Number.isInteger(limitParam) && limitParam > 0 && limitParam <= 500 ? limitParam : 200;

    const rows = await db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.createdAt), desc(bookings.id))
      .limit(limit);

    return NextResponse.json({ success: true, data: rows });
  } catch (error: unknown) {
    console.error('[api/admin/bookings] GET error:', error);
    if (isDbUnavailableError(error)) return dbOffline([]);
    return NextResponse.json({ success: false, error: 'Failed to load bookings' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const authResult = await requireAuthenticatedAdmin();
  if (authResult.response) return authResult.response;
  if (!hasPermission(authResult.admin.role, authResult.admin.permissions, 'bookings', 'manage')) {
    return NextResponse.json(
      { success: false, code: 'FORBIDDEN', error: 'Forbidden: insufficient permissions' },
      { status: 403 }
    );
  }
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    const rawBody = await request.json();
    const parsed = updateBookingSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid booking update payload', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const inputId = normalizeBookingId(idParam ?? parsed.data.id);
    if ('error' in inputId) {
      return NextResponse.json({ success: false, error: inputId.error }, { status: 400 });
    }

    const existingRows = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, inputId.id))
      .limit(1);
    const existing = existingRows[0];
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    const updateSet: Partial<typeof bookings.$inferInsert> = {
      updatedBy: authResult.admin.email,
    };

    if (parsed.data.status !== undefined) {
      try {
        updateSet.status = normalizeStatus(parsed.data.status);
      } catch {
        return NextResponse.json({ success: false, error: 'Invalid booking status' }, { status: 400 });
      }
    }

    if (parsed.data.room !== undefined) {
      updateSet.room = parsed.data.room || null;
    }
    if (parsed.data.trxId !== undefined) {
      updateSet.trxId = parsed.data.trxId || null;
    }

    const nextAmount = parsed.data.amount !== undefined ? parsed.data.amount : Number(existing.amount ?? 0);
    const nextDiscount = parsed.data.discount !== undefined ? parsed.data.discount : Number(existing.discount ?? 0);
    const nextPaid = parsed.data.paidAmount !== undefined ? parsed.data.paidAmount : Number(existing.paidAmount ?? 0);
    const nextDue = Math.max(0, nextAmount - nextDiscount - nextPaid);

    if (
      parsed.data.amount !== undefined ||
      parsed.data.discount !== undefined ||
      parsed.data.paidAmount !== undefined
    ) {
      updateSet.amount = nextAmount.toFixed(2);
      updateSet.discount = nextDiscount.toFixed(2);
      updateSet.paidAmount = nextPaid.toFixed(2);
      updateSet.dueAmount = nextDue.toFixed(2);
    }

    await db.update(bookings).set(updateSet).where(eq(bookings.id, inputId.id));

    await logAdminAudit({
      actorUserId: authResult.admin.id,
      action: 'booking_updated',
      summary: `Updated booking #${inputId.id} (${existing.guestName})${updateSet.status ? ` → ${updateSet.status}` : ''}`,
    });

    const [updated] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, inputId.id))
      .limit(1);

    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    console.error('[api/admin/bookings] PUT error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to update booking' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authResult = await requireAuthenticatedAdmin();
  if (authResult.response) return authResult.response;
  if (!hasPermission(authResult.admin.role, authResult.admin.permissions, 'bookings', 'manage')) {
    return NextResponse.json(
      { success: false, code: 'FORBIDDEN', error: 'Forbidden: insufficient permissions' },
      { status: 403 }
    );
  }
  if (!isDatabaseConfigured()) return dbOffline();

  try {
    const { searchParams } = new URL(request.url);
    const inputId = normalizeBookingId(searchParams.get('id'));
    if ('error' in inputId) {
      return NextResponse.json({ success: false, error: inputId.error }, { status: 400 });
    }

    const result = await db.delete(bookings).where(eq(bookings.id, inputId.id));
    if (result[0].affectedRows === 0) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    await logAdminAudit({
      actorUserId: authResult.admin.id,
      action: 'booking_deleted',
      summary: `Deleted booking #${inputId.id}`,
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('[api/admin/bookings] DELETE error:', error);
    if (isDbUnavailableError(error)) return dbOffline();
    return NextResponse.json({ success: false, error: 'Failed to delete booking' }, { status: 500 });
  }
}
