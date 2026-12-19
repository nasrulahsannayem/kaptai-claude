import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingEstimate,
  calculateNights,
  nextDayIso,
  resolveStaySlug,
  buildWhatsAppBookingUrl,
  formatTaka,
} from './booking-estimate';
import { validateBooking } from './booking';

test('resolveStaySlug maps aliases to TYPES keys', () => {
  assert.equal(resolveStaySlug('tree-house'), 'tree');
  assert.equal(resolveStaySlug('exclusive-cottage'), 'cottage');
  assert.equal(resolveStaySlug('twin-cottage'), 'twin');
  assert.equal(resolveStaySlug('premium-cottage'), 'premium');
  assert.equal(resolveStaySlug('camping'), 'tent');
  assert.equal(resolveStaySlug('jumghor'), 'jumghor');
});

test('calculateNights and nextDayIso handle valid and invalid dates', () => {
  assert.equal(calculateNights('2026-12-20', '2026-12-22'), 2);
  assert.equal(calculateNights('2026-12-22', '2026-12-22'), 0);
  assert.equal(calculateNights('2026-12-25', '2026-12-22'), 0);
  assert.equal(nextDayIso('2026-12-31'), '2027-01-01');
});

test('calculateBookingEstimate computes tiered pricing and multi-night advance', () => {
  const treeCouple = calculateBookingEstimate({
    staySlug: 'tree',
    guests: 2,
    checkIn: '2026-12-20',
    checkOut: '2026-12-22',
  });
  assert.equal(treeCouple.isValidDates, true);
  assert.equal(treeCouple.nights, 2);
  assert.equal(treeCouple.nightlyTotal, 6000);
  assert.equal(treeCouple.total, 12000);
  assert.equal(treeCouple.advance, 6000);

  const jumghorSmall = calculateBookingEstimate({
    staySlug: 'jumghor',
    guests: 3,
    checkIn: '2026-12-20',
    checkOut: '2026-12-21',
  });
  assert.equal(jumghorSmall.minGuestsApplied, true);
  assert.equal(jumghorSmall.billedGuests, 5);
  assert.equal(jumghorSmall.total, 8500);
  assert.equal(jumghorSmall.advance, 4250);

  const badDates = calculateBookingEstimate({
    staySlug: 'premium',
    guests: 2,
    checkIn: '2026-12-25',
    checkOut: '2026-12-22',
  });
  assert.equal(badDates.isValidDates, false);
  assert.ok(badDates.dateError);
});

test('formatTaka and buildWhatsAppBookingUrl respect active locale', () => {
  assert.equal(formatTaka(6000, 'en'), '৳6,000');
  assert.equal(formatTaka(6000, 'bn'), '৳৬,০০০');

  const estimate = calculateBookingEstimate({
    staySlug: 'twin',
    guests: 2,
    checkIn: '2026-12-20',
    checkOut: '2026-12-21',
  });
  const enUrl = buildWhatsAppBookingUrl({
    locale: 'en',
    staySlug: 'twin',
    guests: 2,
    checkIn: '2026-12-20',
    checkOut: '2026-12-21',
    estimate,
  });
  assert.ok(decodeURIComponent(enUrl).includes('Twin Cottage'));
  assert.ok(decodeURIComponent(enUrl).includes('৳4,800'));

  const bnUrl = buildWhatsAppBookingUrl({
    locale: 'bn',
    staySlug: 'twin',
    guests: 2,
    checkIn: '2026-12-20',
    checkOut: '2026-12-21',
    estimate,
  });
  assert.ok(decodeURIComponent(bnUrl).includes('টুইন কটেজ'));
  assert.ok(decodeURIComponent(bnUrl).includes('৳৪,৮০০'));
});

test('validateBooking rejects checkOut on or before checkIn', () => {
  const result = validateBooking({
    name: 'Tariq',
    email: 'tariq@example.com',
    phone: '01711223344',
    staySlug: 'tree',
    checkIn: '2026-12-25',
    checkOut: '2026-12-25',
    guests: 2,
  });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.fieldErrors.checkOut);
  }
});
