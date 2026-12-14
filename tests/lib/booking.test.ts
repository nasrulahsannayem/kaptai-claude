import { describe, it, expect } from 'vitest';
import { validateBooking } from '@/lib/booking';

const good: any = {
  name: 'Arif', email: 'arif@example.com', phone: '+8801577299381',
  staySlug: 'tree-house', checkIn: '2026-01-01', checkOut: '2026-01-03', guests: 2,
};

describe('validateBooking', () => {
  it('accepts a well-formed booking', () => {
    const r = validateBooking(good);
    expect(r.ok).toBe(true);
  });
  it('rejects a too-short name', () => {
    const r = validateBooking({ ...good, name: 'A' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.name).toBeDefined();
  });
  it('rejects an invalid email', () => {
    const r = validateBooking({ ...good, email: 'nope' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.email).toBeDefined();
  });
  it('rejects a phone shorter than 10 digits', () => {
    const r = validateBooking({ ...good, phone: '12345' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.phone).toBeDefined();
  });
  it('rejects a non-parseable check-in date', () => {
    const r = validateBooking({ ...good, checkIn: 'not-a-date' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.checkIn).toBeDefined();
  });
  it('rejects zero guests', () => {
    const r = validateBooking({ ...good, guests: 0 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.guests).toBeDefined();
  });
});