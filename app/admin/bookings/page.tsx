import { redirect } from 'next/navigation';
import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { bookings } from '@/db/schema';
import { resolveCurrentAdmin } from '@/lib/api-guard';
import { hasPermission } from '@/lib/rbac';
import { getLocale } from '@/lib/bilingual.server';
import { isDatabaseConfigured } from '@/lib/db-error';
import { AdminAccessDenied } from '@/components/admin/AdminAccessDenied';
import { BookingsClient, type AdminBookingRow } from '@/components/admin/BookingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminBookingsPage() {
  const resolution = await resolveCurrentAdmin();
  const locale = await getLocale();

  if (resolution.status !== 'ok') {
    redirect('/admin/login');
  }

  if (!hasPermission(resolution.admin.role, resolution.admin.permissions, 'bookings', 'view')) {
    return <AdminAccessDenied locale={locale} />;
  }

  const canManage = hasPermission(
    resolution.admin.role,
    resolution.admin.permissions,
    'bookings',
    'manage'
  );

  let initialBookings: AdminBookingRow[] = [];
  let dbUnavailable = !isDatabaseConfigured();

  if (!dbUnavailable) {
    try {
      const rows = await db
        .select()
        .from(bookings)
        .orderBy(desc(bookings.createdAt), desc(bookings.id))
        .limit(250);

      initialBookings = rows.map((r) => ({
        id: r.id,
        guestName: r.guestName,
        checkIn: r.checkIn instanceof Date ? r.checkIn.toISOString() : String(r.checkIn),
        checkOut: r.checkOut instanceof Date ? r.checkOut.toISOString() : String(r.checkOut),
        status: r.status ?? 'pending',
        room: r.room,
        amount: String(r.amount ?? '0.00'),
        phone: r.phone,
        trxId: r.trxId,
        createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt ? String(r.createdAt) : null,
        email: r.email,
        address: r.address,
        nid: r.nid,
        discount: r.discount != null ? String(r.discount) : '0.00',
        paidAmount: r.paidAmount != null ? String(r.paidAmount) : '0.00',
        dueAmount: r.dueAmount != null ? String(r.dueAmount) : '0.00',
        createdBy: r.createdBy,
        updatedBy: r.updatedBy,
        staySlug: r.staySlug,
        guests: r.guests,
      }));
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
      dbUnavailable = true;
    }
  }

  return (
    <BookingsClient
      initialBookings={initialBookings}
      canManage={canManage}
      dbUnavailable={dbUnavailable}
      locale={locale}
    />
  );
}