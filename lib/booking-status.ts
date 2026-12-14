export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export function normalizeStatus(v: string): BookingStatus {
  if (v === 'pending') return 'pending';
  if (v === 'confirmed') return 'confirmed';
  if (v === 'cancelled') return 'cancelled';
  throw new Error(`Invalid status: ${v}`);
}

export function normalizeBookingId(id: any): { id: number } | { error: string } {
  const n = Number(id);
  if (!Number.isFinite(n) || n <= 0) return { error: 'id required' };
  return { id: n };
}