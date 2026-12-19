export const GENERAL_KEY = 'general';

export const ALLOWED_SETTING_KEYS = new Set([
  'site',
  'general',
  'gallery_cats',
  'faq_cats',
  'hero',
  'hero_slides',
  'eco_strip',
  'booking',
  'reach',
  'cta',
  'filters',
]);

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function upsertSettingsPayload(body: Record<string, unknown>) {
  const value: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body)) {
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || v === null) {
      value[k] = v;
    }
  }
  return { key: GENERAL_KEY, value };
}

export function sanitizeSiteSettings(raw: unknown): { ok: true; value: Record<string, string> } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid site settings object' };
  }
  const allowedFields = [
    'domain',
    'name_bn',
    'name_en',
    'location_bn',
    'location_en',
    'phone_display',
    'phone_intl',
    'whatsapp',
    'email',
    'address_bn',
    'address_en',
    'facebook',
    'youtubeChannel',
    'bookingForm',
    'mapsUrl',
    'wa_default_bn',
    'wa_default_en',
  ];
  const urlFields = new Set(['domain', 'facebook', 'youtubeChannel', 'bookingForm', 'mapsUrl']);
  const input = raw as Record<string, unknown>;
  const cleaned: Record<string, string> = {};

  for (const field of allowedFields) {
    if (input[field] === undefined || input[field] === null) continue;
    const val = String(input[field]).trim();
    if (urlFields.has(field) && val && !isSafeHttpUrl(val)) {
      return { ok: false, error: `Invalid URL for ${field}` };
    }
    cleaned[field] = val.slice(0, 500);
  }

  return { ok: true, value: cleaned };
}
