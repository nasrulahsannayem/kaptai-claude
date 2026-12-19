export type CanonicalBookingStatus =
  | 'pending'
  | 'Confirmed'
  | 'Checked In'
  | 'Checked Out'
  | 'Cancelled';

export const BOOKING_STATUS_OPTIONS: Array<{
  value: CanonicalBookingStatus;
  label: { bn: string; en: string };
  badgeClass: string;
}> = [
  {
    value: 'pending',
    label: { bn: 'অপেক্ষমান', en: 'Pending' },
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
  },
  {
    value: 'Confirmed',
    label: { bn: 'নিশ্চিত', en: 'Confirmed' },
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  },
  {
    value: 'Checked In',
    label: { bn: 'চেক-ইন', en: 'Checked In' },
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-200',
  },
  {
    value: 'Checked Out',
    label: { bn: 'চেক-আউট', en: 'Checked Out' },
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-200',
  },
  {
    value: 'Cancelled',
    label: { bn: 'বাতিল', en: 'Cancelled' },
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-200',
  },
];

export type BookingStatus = CanonicalBookingStatus | 'confirmed' | 'cancelled';

export function normalizeStatus(v: unknown): CanonicalBookingStatus {
  const s = String(v ?? '').trim().toLowerCase();
  if (s === 'pending' || s === '') return 'pending';
  if (s === 'confirmed') return 'Confirmed';
  if (s === 'checked in' || s === 'checked_in' || s === 'checkedin') return 'Checked In';
  if (s === 'checked out' || s === 'checked_out' || s === 'checkedout') return 'Checked Out';
  if (s === 'cancelled' || s === 'canceled') return 'Cancelled';
  throw new Error(`Invalid status: ${String(v)}`);
}

export function getStatusMeta(v: unknown) {
  let canonical: CanonicalBookingStatus = 'pending';
  try {
    canonical = normalizeStatus(v);
  } catch {
    canonical = 'pending';
  }
  return (
    BOOKING_STATUS_OPTIONS.find((opt) => opt.value === canonical) ??
    BOOKING_STATUS_OPTIONS[0]
  );
}

export function normalizeBookingId(id: unknown): { id: number } | { error: string } {
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) return { error: 'id required' };
  return { id: n };
}
