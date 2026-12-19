import type { Locale } from './bilingual';
import { TYPES, SITE, type StayType } from './content';

export interface BookingEstimate {
  staySlug: string;
  stayName: { bn: string; en: string };
  nights: number;
  guests: number;
  billedGuests: number;
  nightlyTotal: number;
  total: number;
  advance: number;
  perPersonNight: number;
  minGuestsApplied: boolean;
  isValidDates: boolean;
  dateError: { bn: string; en: string } | null;
}

/**
 * Normalize a stay slug alias (e.g. "tree-house") to its TYPES key ("tree").
 */
export function resolveStaySlug(rawSlug: string, stayTypes: Record<string, StayType> = TYPES): string {
  const key = rawSlug.trim().toLowerCase();
  if (key in stayTypes || key in TYPES) return key;
  const aliases: Record<string, string> = {
    'tree-house': 'tree',
    'exclusive-cottage': 'cottage',
    'twin-cottage': 'twin',
    'premium-cottage': 'premium',
    camping: 'tent',
  };
  return aliases[key] ?? 'tree';
}

/**
 * Compute YYYY-MM-DD for the day after the given YYYY-MM-DD string in UTC.
 */
export function nextDayIso(dateStr: string): string {
  const parsed = parseIsoDateUtc(dateStr);
  if (!parsed) {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  }
  const next = new Date(parsed.getTime() + 86400000);
  return next.toISOString().split('T')[0];
}

function parseIsoDateUtc(dateStr: string): Date | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

/**
 * Number of nights between two YYYY-MM-DD dates (checkOut - checkIn).
 * Returns 0 if either date is missing/invalid or checkOut <= checkIn.
 */
export function calculateNights(checkIn: string, checkOut: string): number {
  const start = parseIsoDateUtc(checkIn);
  const end = parseIsoDateUtc(checkOut);
  if (!start || !end) return 0;
  const diffDays = Math.round((end.getTime() - start.getTime()) / 86400000);
  return diffDays > 0 ? diffDays : 0;
}

/**
 * Compute the nightly rate using the resort's published pricing rules.
 */
function calculateNightlyRate(
  slug: string,
  guests: number,
  stayTypes: Record<string, StayType> = TYPES
): {
  nightlyTotal: number;
  billedGuests: number;
  minGuestsApplied: boolean;
} {
  const safeGuests = Math.max(1, Math.floor(guests) || 1);

  if (slug === 'tree') {
    if (safeGuests === 1) return { nightlyTotal: 4500, billedGuests: 1, minGuestsApplied: false };
    if (safeGuests === 2) return { nightlyTotal: 6000, billedGuests: 2, minGuestsApplied: false };
    if (safeGuests === 3) return { nightlyTotal: 8500, billedGuests: 3, minGuestsApplied: false };
    return { nightlyTotal: safeGuests * 2500, billedGuests: safeGuests, minGuestsApplied: false };
  }

  if (slug === 'cottage') {
    if (safeGuests === 1) return { nightlyTotal: 3500, billedGuests: 1, minGuestsApplied: false };
    if (safeGuests === 2) return { nightlyTotal: 4800, billedGuests: 2, minGuestsApplied: false };
    return { nightlyTotal: safeGuests * 2000, billedGuests: safeGuests, minGuestsApplied: false };
  }

  if (slug === 'twin') {
    if (safeGuests === 1) return { nightlyTotal: 3500, billedGuests: 1, minGuestsApplied: false };
    return { nightlyTotal: safeGuests * 2400, billedGuests: safeGuests, minGuestsApplied: false };
  }

  if (slug === 'premium') {
    return { nightlyTotal: safeGuests * 3500, billedGuests: safeGuests, minGuestsApplied: false };
  }

  if (slug === 'jumghor') {
    const billedGuests = Math.max(5, safeGuests);
    return {
      nightlyTotal: billedGuests * 1700,
      billedGuests,
      minGuestsApplied: safeGuests < 5,
    };
  }

  if (slug === 'tent') {
    return { nightlyTotal: safeGuests * 1400, billedGuests: safeGuests, minGuestsApplied: false };
  }

  const customAmt = stayTypes[slug]?.price?.amt;
  const fallbackAmt = Number.isFinite(customAmt) && customAmt > 0 ? customAmt : 1400;
  return { nightlyTotal: safeGuests * fallbackAmt, billedGuests: safeGuests, minGuestsApplied: false };
}

/**
 * Calculate live booking price estimate (nightly rate, total, 50% advance).
 */
export function calculateBookingEstimate(input: {
  staySlug: string;
  guests: number;
  checkIn?: string;
  checkOut?: string;
  stayTypes?: Record<string, StayType>;
}): BookingEstimate {
  const stayTypes = input.stayTypes ?? TYPES;
  const staySlug = resolveStaySlug(input.staySlug, stayTypes);
  const stay = stayTypes[staySlug] ?? TYPES[staySlug] ?? TYPES.tree;
  const guests = Math.max(1, Math.min(20, Math.floor(input.guests) || 1));
  const checkIn = input.checkIn ?? '';
  const checkOut = input.checkOut ?? '';

  const hasBothDates = Boolean(checkIn && checkOut);
  const rawNights = hasBothDates ? calculateNights(checkIn, checkOut) : 0;
  const isValidDates = !hasBothDates || rawNights > 0;
  const dateError =
    hasBothDates && rawNights === 0
      ? {
          bn: 'চেক-আউট তারিখ অবশ্যই চেক-ইন তারিখের পরে হতে হবে।',
          en: 'Check-out date must be after check-in date.',
        }
      : null;

  const nights = rawNights > 0 ? rawNights : 1;
  const { nightlyTotal, billedGuests, minGuestsApplied } = calculateNightlyRate(staySlug, guests, stayTypes);
  const total = nightlyTotal * nights;
  const advance = Math.round(total * 0.5);
  const perPersonNight = Math.round(nightlyTotal / guests);

  return {
    staySlug,
    stayName: stay.badge,
    nights,
    guests,
    billedGuests,
    nightlyTotal,
    total,
    advance,
    perPersonNight,
    minGuestsApplied,
    isValidDates,
    dateError,
  };
}

/**
 * Format a number in Bengali or English digits with thousands separators.
 */
export function formatTaka(amount: number, locale: Locale): string {
  const formatted = Math.round(amount).toLocaleString('en-US');
  if (locale === 'bn') {
    const bnDigits = '০১২৩৪৫৬৭৮৯';
    return '৳' + formatted.replace(/\d/g, (d) => bnDigits[Number(d)]);
  }
  return '৳' + formatted;
}

/**
 * Build a localized WhatsApp booking link including stay, dates, guests, and estimate.
 */
export function buildWhatsAppBookingUrl(params: {
  locale: Locale;
  staySlug?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  name?: string;
  estimate?: BookingEstimate | null;
  whatsapp?: string;
  stayTypes?: Record<string, StayType>;
}): string {
  const { locale, staySlug, checkIn, checkOut, guests, name, estimate, whatsapp, stayTypes = TYPES } = params;
  const waNumber = whatsapp?.trim() || SITE.whatsapp;
  let message: string = locale === 'bn' ? SITE.wa_default_bn : SITE.wa_default_en;

  if (staySlug) {
    const slug = resolveStaySlug(staySlug, stayTypes);
    const stay = stayTypes[slug] ?? TYPES[slug] ?? TYPES.tree;
    const parts: string[] = [];

    if (locale === 'bn') {
      parts.push(`আসসালামু আলাইকুম, আমি কাপ্তাই ইকো ভ্যালিতে "${stay.badge.bn}" বুক করতে চাই।`);
      if (name?.trim()) parts.push(`নাম: ${name.trim()}`);
      if (guests) parts.push(`অতিথি: ${guests} জন`);
      if (checkIn) parts.push(`চেক-ইন: ${checkIn}`);
      if (checkOut) parts.push(`চেক-আউট: ${checkOut}`);
      if (estimate && estimate.isValidDates) {
        parts.push(`আনুমানিক মোট: ${formatTaka(estimate.total, 'bn')} (${estimate.nights} রাত)`);
        parts.push(`৫০% অ্যাডভান্স: ${formatTaka(estimate.advance, 'bn')}`);
      }
    } else {
      parts.push(`Hello! I'd like to book "${stay.badge.en}" at Kaptai Eco Valley.`);
      if (name?.trim()) parts.push(`Name: ${name.trim()}`);
      if (guests) parts.push(`Guests: ${guests}`);
      if (checkIn) parts.push(`Check-in: ${checkIn}`);
      if (checkOut) parts.push(`Check-out: ${checkOut}`);
      if (estimate && estimate.isValidDates) {
        parts.push(`Estimated total: ${formatTaka(estimate.total, 'en')} (${estimate.nights} ${estimate.nights === 1 ? 'night' : 'nights'})`);
        parts.push(`50% advance: ${formatTaka(estimate.advance, 'en')}`);
      }
    }

    message = parts.join('\n');
  }

  return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}
