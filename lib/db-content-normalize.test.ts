import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSiteSettings,
  normalizeKeyLabelList,
  normalizeUnitRows,
} from './db-content';
import { sanitizeFaqHtml } from './safe-html';
import { normalizeStatus, getStatusMeta } from './booking-status';
import { isValidImageUrl } from './team';
import { ALLOWED_SETTING_KEYS, sanitizeSiteSettings } from './settings';

test('normalizeSiteSettings merges partial DB overrides over seed defaults', () => {
  const merged = normalizeSiteSettings({
    phone_display: '+880 1999-000000',
    whatsapp: '8801999000000',
    domain: 'https://kaptaiecovalley.com',
  });
  assert.equal(merged.phone_display, '+880 1999-000000');
  assert.equal(merged.whatsapp, '8801999000000');
  assert.equal(merged.domain, 'https://kaptaiecovalley.com');
  assert.ok(merged.name_en.length > 0);
  assert.equal(normalizeSiteSettings(null).name_en, 'Kaptai Eco Valley');
});

test('normalizeKeyLabelList normalizes object arrays, tuple arrays, and maps', () => {
  const fromObjects = normalizeKeyLabelList([
    { key: 'all', label: ['সব', 'All'] },
    { key: 'tree', label: { bn: 'ট্রি হাউজ', en: 'Tree House' } },
  ]);
  assert.deepEqual(fromObjects, [
    ['all', { bn: 'সব', en: 'All' }],
    ['tree', { bn: 'ট্রি হাউজ', en: 'Tree House' }],
  ]);

  const fromTuples = normalizeKeyLabelList([['lakeside', ['লেকের পাড়', 'Lakeside']]]);
  assert.deepEqual(fromTuples, [['lakeside', { bn: 'লেকের পাড়', en: 'Lakeside' }]]);
});

test('normalizeUnitRows normalizes tuple rows and object rows', () => {
  const rows = normalizeUnitRows([
    [['২ জন', '2 Guests'], 6000, ['৳৩,০০০', '৳3,000'], true],
    { label: { bn: '১ জন', en: '1 Guest' }, total: 4500, per: null, rec: false },
  ]);
  assert.equal(rows?.length, 2);
  assert.equal(rows?.[0].total, 6000);
  assert.equal(rows?.[0].rec, true);
  assert.deepEqual(rows?.[0].per, { bn: '৳৩,০০০', en: '৳3,000' });
  assert.equal(rows?.[1].per, null);
});

test('sanitizeFaqHtml strips script tags, inline handlers, and javascript URLs while keeping safe markup', () => {
  const dirty =
    '<p>Call <a href="javascript:alert(1)" onclick="hack()">bad</a> or <a href="https://kaptaiecovalley.com" target="_blank">good</a></p><script>alert(1)</script><button type="button" class="copy" data-copy="01711">Copy</button>';
  const clean = sanitizeFaqHtml(dirty);
  assert.equal(clean.includes('<script>'), false);
  assert.equal(clean.includes('javascript:'), false);
  assert.equal(clean.includes('onclick'), false);
  assert.equal(clean.includes('href="https://kaptaiecovalley.com"'), true);
  assert.equal(clean.includes('rel="noopener noreferrer"'), true);
  assert.equal(clean.includes('data-copy="01711"'), true);
});

test('normalizeStatus handles case variants and throws on invalid status', () => {
  assert.equal(normalizeStatus('pending'), 'pending');
  assert.equal(normalizeStatus('confirmed'), 'Confirmed');
  assert.equal(normalizeStatus('checked_in'), 'Checked In');
  assert.equal(normalizeStatus('checked out'), 'Checked Out');
  assert.equal(normalizeStatus('canceled'), 'Cancelled');
  assert.throws(() => normalizeStatus('unknown_status'));
  assert.equal(getStatusMeta('unknown').value, 'pending');
});

test('isValidImageUrl accepts relative paths and http/https URLs and rejects unsafe schemes', () => {
  assert.equal(isValidImageUrl('/img/team/1.jpg'), true);
  assert.equal(isValidImageUrl('https://res.cloudinary.com/demo/image/upload/a.jpg'), true);
  assert.equal(isValidImageUrl('//evil.com/x.png'), false);
  assert.equal(isValidImageUrl('javascript:alert(1)'), false);
  assert.equal(isValidImageUrl(''), false);
});

test('sanitizeSiteSettings validates allowed URL fields and rejects javascript URLs', () => {
  assert.equal(ALLOWED_SETTING_KEYS.has('site'), true);
  const bad = sanitizeSiteSettings({ domain: 'javascript:alert(1)' });
  assert.equal(bad.ok, false);
  const good = sanitizeSiteSettings({
    name_en: 'Kaptai Eco Valley',
    domain: 'https://kaptaiecovalley.com',
  });
  assert.equal(good.ok, true);
});
