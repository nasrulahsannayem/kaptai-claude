import { db } from '@/db';
import {
  settings,
  stays,
  stayUnits,
  posters,
  meals,
  experiences,
  gallery,
  faqs,
  teamMembers,
} from '@/db/schema';
import { eq, asc } from 'drizzle-orm';
import { isDatabaseConfigured } from '@/lib/db-error';
import { sanitizeFaqHtml } from '@/lib/safe-html';
import {
  SITE as SITE_SEED,
  HERO_SLIDES as HERO_SLIDES_SEED,
  HERO as HERO_SEED,
  FILTERS as FILTERS_SEED,
  TYPES as TYPES_SEED,
  UNITS as UNITS_SEED,
  POSTERS as POSTERS_SEED,
  EXPERIENCE as EXPERIENCE_SEED,
  ECO_STRIP as ECO_STRIP_SEED,
  MEALS as MEALS_SEED,
  GAL_CATS as GAL_CATS_SEED,
  GALLERY as GALLERY_SEED,
  FAQ_CATS as FAQ_CATS_SEED,
  FAQ as FAQ_SEED,
  BOOKING as BOOKING_SEED,
  REACH as REACH_SEED,
  CTA as CTA_SEED,
  FAQ_HEAD as FAQ_HEAD_SEED,
  TEAM_HEAD as TEAM_HEAD_SEED,
  DOCS_HEAD as DOCS_HEAD_SEED,
  STAY_HEAD as STAY_HEAD_SEED,
  PACKAGE_HEAD as PACKAGE_HEAD_SEED,
  EXP_HEAD as EXP_HEAD_SEED,
  FOOD_SUB as FOOD_SUB_SEED,
  GALLERY_HEAD as GALLERY_HEAD_SEED,
  NAV as NAV_SEED,
  DRAWER as DRAWER_SEED,
  FOOTER_EXPLORE as FOOTER_EXPLORE_SEED,
  type Bi,
  type StayType,
  type StayUnit,
  type GalleryItem,
  type Faq,
  type Experience,
  type Meal,
} from '@/lib/content';

export type SiteConfig = {
  domain: string;
  name_bn: string;
  name_en: string;
  location_bn: string;
  location_en: string;
  phone_display: string;
  phone_intl: string;
  whatsapp: string;
  email: string;
  address_bn: string;
  address_en: string;
  facebook: string;
  youtubeChannel: string;
  bookingForm: string;
  mapsUrl: string;
  hours: { open: number; close: number };
  heroVideo: string;
  wa_default_bn: string;
  wa_default_en: string;
};

export interface PosterItem {
  slug: string;
  title: Bi;
  hint: Bi;
}

export interface TeamMemberPublic {
  id?: number;
  name: string;
  role: string;
  phone: string;
  image: string;
  displayOrder: number | null;
}

/**
 * Revalidate time in seconds (1 hour)
 */
export const REVALIDATE_TIME = 3600;

/**
 * Normalize a `{ key, label: [bn, en] }` array, `[key, Bi][]`, or object map into `[string, Bi][]`.
 */
export function normalizeKeyLabelList(val: unknown): [string, Bi][] {
  if (Array.isArray(val)) {
    const out: [string, Bi][] = [];
    for (const item of val) {
      if (Array.isArray(item) && typeof item[0] === 'string') {
        const rawLbl = item[1];
        const lbl: Bi = Array.isArray(rawLbl)
          ? { bn: String(rawLbl[0] ?? ''), en: String(rawLbl[1] ?? '') }
          : rawLbl && typeof rawLbl === 'object'
          ? { bn: String((rawLbl as Bi).bn ?? ''), en: String((rawLbl as Bi).en ?? '') }
          : { bn: String(rawLbl ?? ''), en: String(rawLbl ?? '') };
        out.push([item[0], lbl]);
      } else if (item && typeof item === 'object' && 'key' in item) {
        const obj = item as { key: string; label?: [string, string] | Bi };
        const rawLbl = obj.label;
        const lbl: Bi = Array.isArray(rawLbl)
          ? { bn: String(rawLbl[0] ?? ''), en: String(rawLbl[1] ?? '') }
          : rawLbl && typeof rawLbl === 'object'
          ? { bn: String(rawLbl.bn ?? ''), en: String(rawLbl.en ?? '') }
          : { bn: '', en: '' };
        out.push([String(obj.key), lbl]);
      }
    }
    return out;
  }
  if (val && typeof val === 'object') {
    return Object.entries(val as Record<string, unknown>).map(([key, rawLbl]) => {
      const lbl: Bi = Array.isArray(rawLbl)
        ? { bn: String(rawLbl[0] ?? ''), en: String(rawLbl[1] ?? '') }
        : rawLbl && typeof rawLbl === 'object' && 'bn' in rawLbl
        ? { bn: String((rawLbl as Bi).bn ?? ''), en: String((rawLbl as Bi).en ?? '') }
        : { bn: String(rawLbl ?? ''), en: String(rawLbl ?? '') };
      return [key, lbl];
    });
  }
  return [];
}

/**
 * Merge DB `settings.site` JSON object over SITE_SEED safely.
 */
export function normalizeSiteSettings(val: unknown): SiteConfig {
  const base: SiteConfig = { ...SITE_SEED, hours: { ...SITE_SEED.hours } };
  if (!val || typeof val !== 'object' || Array.isArray(val)) return base;
  const src = val as Record<string, unknown>;
  const strFields: Array<Exclude<keyof SiteConfig, 'hours'>> = [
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
    'heroVideo',
    'wa_default_bn',
    'wa_default_en',
  ];
  for (const key of strFields) {
    if (typeof src[key] === 'string' && src[key].trim() !== '') {
      base[key] = src[key].trim();
    }
  }
  return base;
}

/**
 * Normalize stay_units `rows` JSON (seed stores `[ [bn, en], total, [bn, en] | null, rec ]`).
 */
export function normalizeUnitRows(raw: unknown): StayUnit['rows'] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const out: NonNullable<StayUnit['rows']> = [];
  for (const row of raw) {
    if (Array.isArray(row)) {
      const labelRaw = row[0];
      const label: Bi = Array.isArray(labelRaw)
        ? { bn: String(labelRaw[0] ?? ''), en: String(labelRaw[1] ?? '') }
        : labelRaw && typeof labelRaw === 'object'
        ? { bn: String((labelRaw as Bi).bn ?? ''), en: String((labelRaw as Bi).en ?? '') }
        : { bn: String(labelRaw ?? ''), en: String(labelRaw ?? '') };
      const total = Number(row[1]) || 0;
      const perRaw = row[2];
      const per: Bi | null = Array.isArray(perRaw)
        ? { bn: String(perRaw[0] ?? ''), en: String(perRaw[1] ?? '') }
        : perRaw && typeof perRaw === 'object'
        ? { bn: String((perRaw as Bi).bn ?? ''), en: String((perRaw as Bi).en ?? '') }
        : null;
      const rec = Boolean(row[3]);
      out.push({ label, total, per, rec });
    } else if (row && typeof row === 'object' && 'label' in row) {
      const obj = row as { label: Bi; total: number; per?: Bi | null; rec?: boolean };
      out.push({
        label: obj.label,
        total: Number(obj.total) || 0,
        per: obj.per ?? null,
        rec: Boolean(obj.rec),
      });
    }
  }
  return out.length > 0 ? out : undefined;
}

/**
 * Normalize `[icon, [bn, en]]` or `{ icon, text: Bi }` arrays.
 */
function normalizeIconTextList(raw: unknown): { icon: string; text: Bi }[] {
  if (!Array.isArray(raw)) return [];
  const out: { icon: string; text: Bi }[] = [];
  for (const item of raw) {
    if (Array.isArray(item) && typeof item[0] === 'string') {
      const pair = item[1];
      const text: Bi = Array.isArray(pair)
        ? { bn: String(pair[0] ?? ''), en: String(pair[1] ?? '') }
        : pair && typeof pair === 'object'
        ? { bn: String((pair as Bi).bn ?? ''), en: String((pair as Bi).en ?? '') }
        : { bn: String(pair ?? ''), en: String(pair ?? '') };
      out.push({ icon: item[0], text });
    } else if (item && typeof item === 'object' && 'icon' in item && 'text' in item) {
      const obj = item as { icon: string; text: Bi };
      out.push({ icon: String(obj.icon), text: obj.text });
    }
  }
  return out;
}

/**
 * Fetch site settings object from DB merged over seed fallback.
 */
export async function getSettings(): Promise<SiteConfig> {
  if (!isDatabaseConfigured()) return normalizeSiteSettings(null);
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'site')).limit(1);
    if (result.length > 0 && result[0].value) {
      return normalizeSiteSettings(result[0].value);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch site settings from DB, using seed:', error);
  }
  return normalizeSiteSettings(null);
}

/**
 * Fetch hero slides from DB with seed fallback.
 */
export async function getHeroSlides() {
  if (!isDatabaseConfigured()) return HERO_SLIDES_SEED;
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'hero_slides')).limit(1);
    if (result.length > 0 && Array.isArray(result[0].value) && result[0].value.length > 0) {
      return result[0].value as typeof HERO_SLIDES_SEED;
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch hero slides from DB, using seed:', error);
  }
  return HERO_SLIDES_SEED;
}

/**
 * Fetch HERO content from DB with seed fallback.
 */
export async function getHero() {
  if (!isDatabaseConfigured()) return HERO_SEED;
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'hero')).limit(1);
    if (result.length > 0 && result[0].value && typeof result[0].value === 'object' && !Array.isArray(result[0].value)) {
      return { ...HERO_SEED, ...(result[0].value as Partial<typeof HERO_SEED>) };
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch hero from DB, using seed:', error);
  }
  return HERO_SEED;
}

/**
 * Fetch FILTERS from DB with seed fallback.
 */
export async function getFilters(): Promise<[string, Bi][]> {
  if (!isDatabaseConfigured()) return FILTERS_SEED;
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'filters')).limit(1);
    if (result.length > 0 && result[0].value) {
      const normalized = normalizeKeyLabelList(result[0].value);
      if (normalized.length > 0) return normalized;
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch filters from DB, using seed:', error);
  }
  return FILTERS_SEED;
}

/**
 * Fetch all stay types from DB with seed fallback.
 * Preserves published pricing rows from TYPES_SEED when not stored on the `stays` table.
 */
export async function getStayTypes(): Promise<Record<string, StayType>> {
  if (!isDatabaseConfigured()) return TYPES_SEED;
  try {
    const dbStays = await db.select().from(stays).orderBy(asc(stays.id));
    if (dbStays.length > 0) {
      const types: Record<string, StayType> = {};
      for (const stay of dbStays) {
        const seedMatch = TYPES_SEED[stay.slug];
        const descBnArr = Array.isArray(stay.descBn) ? stay.descBn : [];
        const descEnArr = Array.isArray(stay.descEn) ? stay.descEn : [];
        types[stay.slug] = {
          cat: stay.cat,
          badge: { bn: stay.badgeBn, en: stay.badgeEn },
          icon: stay.icon,
          tagline: { bn: stay.taglineBn, en: stay.taglineEn },
          desc: [
            { bn: String(descBnArr[0] ?? ''), en: String(descEnArr[0] ?? '') },
            { bn: String(descBnArr[1] ?? ''), en: String(descEnArr[1] ?? '') },
          ],
          cap: { bn: stay.capBn ?? '', en: stay.capEn ?? '' },
          attached: Boolean(stay.attached),
          wash: { bn: stay.washBn ?? '', en: stay.washEn ?? '' },
          power: stay.powerBn ? { bn: stay.powerBn, en: stay.powerEn ?? '' } : null,
          wifi: { bn: stay.wifiBn ?? '', en: stay.wifiEn ?? '' },
          charge: { bn: stay.chargeBn ?? '', en: stay.chargeEn ?? '' },
          price: {
            amt: stay.priceAmt,
            unit: { bn: stay.priceUnitBn, en: stay.priceUnitEn },
            prefix: Boolean(stay.pricePrefix),
          },
          rows: seedMatch?.rows ?? [],
          extra_know: normalizeIconTextList(stay.extraKnow),
          extra_inc: normalizeIconTextList(stay.extraInc),
          poster: seedMatch?.poster ?? stay.slug,
        };
      }
      return types;
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch stay types from DB, using seed:', error);
  }
  return TYPES_SEED;
}

/**
 * Fetch all stay units from DB with seed fallback.
 */
export async function getStayUnits(): Promise<StayUnit[]> {
  if (!isDatabaseConfigured()) return UNITS_SEED;
  try {
    const dbStays = await db.select({ id: stays.id, slug: stays.slug }).from(stays).orderBy(asc(stays.id));
    const staySlugById = new Map<number, string>();
    for (const stay of dbStays) {
      staySlugById.set(stay.id, stay.slug);
    }

    const dbUnits = await db.select().from(stayUnits).orderBy(asc(stayUnits.id));
    if (dbUnits.length > 0) {
      return dbUnits.map((u) => ({
        slug: u.slug,
        type: (u.stayId != null ? staySlugById.get(u.stayId) : undefined) ?? '',
        name: { bn: u.nameBn, en: u.nameEn },
        cap: u.capBn ? { bn: u.capBn, en: u.capEn ?? '' } : undefined,
        rows: normalizeUnitRows(u.rows),
        photos: Array.isArray(u.photos) ? u.photos.map(String) : [],
      }));
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch all stay units from DB, using seed:', error);
  }
  return UNITS_SEED;
}

/**
 * Fetch posters from DB with seed fallback.
 */
export async function getPosters(): Promise<PosterItem[]> {
  if (!isDatabaseConfigured()) return POSTERS_SEED;
  try {
    const dbPosters = await db.select().from(posters).orderBy(asc(posters.id));
    if (dbPosters.length > 0) {
      return dbPosters.map((p) => ({
        slug: p.slug,
        title: { bn: p.bn, en: p.en },
        hint: { bn: p.hintBn, en: p.hintEn },
      }));
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch posters from DB, using seed:', error);
  }
  return POSTERS_SEED;
}

/**
 * Fetch experiences from DB with seed fallback.
 */
export async function getExperiences(): Promise<Experience[]> {
  if (!isDatabaseConfigured()) return EXPERIENCE_SEED;
  try {
    const dbExperiences = await db.select().from(experiences).orderBy(asc(experiences.id));
    if (dbExperiences.length > 0) {
      return dbExperiences.map((e) => ({
        photo: e.photo,
        icon: e.icon,
        title: { bn: e.bnTitle, en: e.enTitle },
        text: { bn: e.bnText, en: e.enText },
      }));
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch experiences from DB, using seed:', error);
  }
  return EXPERIENCE_SEED;
}

/**
 * Fetch eco strip from DB with seed fallback.
 */
export async function getEcoStrip() {
  if (!isDatabaseConfigured()) return ECO_STRIP_SEED;
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'eco_strip')).limit(1);
    if (result.length > 0 && Array.isArray(result[0].value) && result[0].value.length > 0) {
      return normalizeIconTextList(result[0].value);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch eco strip from DB, using seed:', error);
  }
  return ECO_STRIP_SEED;
}

/**
 * Fetch meals from DB with seed fallback.
 */
export async function getMeals(): Promise<Meal[]> {
  if (!isDatabaseConfigured()) return MEALS_SEED;
  try {
    const dbMeals = await db.select().from(meals).orderBy(asc(meals.id));
    if (dbMeals.length > 0) {
      return dbMeals.map((m) => ({
        icon: m.icon,
        title: { bn: m.bnTitle, en: m.enTitle },
        time: { bn: m.bnTime, en: m.enTime },
        menu: { bn: m.bnMenu, en: m.enMenu },
      }));
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch meals from DB, using seed:', error);
  }
  return MEALS_SEED;
}

/**
 * Fetch gallery categories from DB with seed fallback.
 */
export async function getGalleryCats(): Promise<[string, Bi][]> {
  if (!isDatabaseConfigured()) return GAL_CATS_SEED;
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'gallery_cats')).limit(1);
    if (result.length > 0 && result[0].value) {
      const normalized = normalizeKeyLabelList(result[0].value);
      if (normalized.length > 0) return normalized;
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch gallery cats from DB, using seed:', error);
  }
  return GAL_CATS_SEED;
}

/**
 * Fetch gallery items from DB with seed fallback.
 */
export async function getGallery(): Promise<GalleryItem[]> {
  if (!isDatabaseConfigured()) return GALLERY_SEED;
  try {
    const dbGallery = await db.select().from(gallery).orderBy(asc(gallery.displayOrder));
    if (dbGallery.length > 0) {
      const seedOptByKey = new Map(GALLERY_SEED.map((s) => [s.key, s.opt]));
      const seedNumByKey = new Map(GALLERY_SEED.map((s) => [s.key, s.n]));
      return dbGallery.map((g, idx) => ({
        n: seedNumByKey.get(g.key) ?? String((g.displayOrder ?? idx) + 1).padStart(2, '0'),
        key: g.key,
        cat: g.cat,
        cap: { bn: g.captionBn ?? '', en: g.captionEn ?? '' },
        opt: seedOptByKey.get(g.key),
      }));
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch gallery from DB, using seed:', error);
  }
  return GALLERY_SEED;
}

/**
 * Fetch FAQ categories from DB with seed fallback.
 */
export async function getFaqCats(): Promise<[string, Bi][]> {
  if (!isDatabaseConfigured()) return FAQ_CATS_SEED;
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'faq_cats')).limit(1);
    if (result.length > 0 && result[0].value) {
      const normalized = normalizeKeyLabelList(result[0].value);
      if (normalized.length > 0) return normalized;
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch FAQ cats from DB, using seed:', error);
  }
  return FAQ_CATS_SEED;
}

/**
 * Fetch FAQs from DB with seed fallback (HTML answers sanitized).
 */
export async function getFaqs(): Promise<Faq[]> {
  if (!isDatabaseConfigured()) return FAQ_SEED;
  try {
    const dbFaqs = await db.select().from(faqs).orderBy(asc(faqs.id));
    if (dbFaqs.length > 0) {
      return dbFaqs.map((f) => ({
        cat: f.cat,
        id: f.faqId,
        q: { bn: f.qBn, en: f.qEn },
        a: { bn: sanitizeFaqHtml(f.aBn), en: sanitizeFaqHtml(f.aEn) },
      }));
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch FAQs from DB, using seed:', error);
  }
  return FAQ_SEED;
}

/**
 * Fetch booking content from DB with seed fallback.
 */
export async function getBooking() {
  if (!isDatabaseConfigured()) return BOOKING_SEED;
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'booking')).limit(1);
    if (result.length > 0 && result[0].value && typeof result[0].value === 'object' && !Array.isArray(result[0].value)) {
      return { ...BOOKING_SEED, ...(result[0].value as Partial<typeof BOOKING_SEED>) };
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch booking from DB, using seed:', error);
  }
  return BOOKING_SEED;
}

/**
 * Fetch reach content from DB with seed fallback.
 */
export async function getReach() {
  if (!isDatabaseConfigured()) return REACH_SEED;
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'reach')).limit(1);
    if (result.length > 0 && result[0].value && typeof result[0].value === 'object' && !Array.isArray(result[0].value)) {
      return { ...REACH_SEED, ...(result[0].value as Partial<typeof REACH_SEED>) };
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch reach from DB, using seed:', error);
  }
  return REACH_SEED;
}

/**
 * Fetch CTA from DB with seed fallback.
 */
export async function getCta(): Promise<Bi> {
  if (!isDatabaseConfigured()) return CTA_SEED;
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'cta')).limit(1);
    if (result.length > 0 && result[0].value && typeof result[0].value === 'object' && 'bn' in result[0].value) {
      return result[0].value as Bi;
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch CTA from DB, using seed:', error);
  }
  return CTA_SEED;
}

/**
 * Fetch team members from DB with empty fallback.
 */
export async function getTeamMembers(): Promise<TeamMemberPublic[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const dbTeam = await db.select().from(teamMembers).orderBy(asc(teamMembers.displayOrder), asc(teamMembers.id));
    if (dbTeam.length > 0) {
      return dbTeam.map((t) => ({
        id: t.id,
        name: t.name,
        role: t.role,
        phone: t.phone,
        image: t.image,
        displayOrder: t.displayOrder,
      }));
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch team members from DB, using seed:', error);
  }
  return [];
}

/**
 * Get all page content in one call (for homepage & stay detail pages).
 */
export async function getPageContent() {
  const [
    site,
    heroSlides,
    hero,
    filters,
    types,
    units,
    postersList,
    experiencesList,
    ecoStrip,
    mealsList,
    galCats,
    galleryItems,
    faqCats,
    faqsList,
    booking,
    reach,
    cta,
    teamMembersList,
  ] = await Promise.all([
    getSettings(),
    getHeroSlides(),
    getHero(),
    getFilters(),
    getStayTypes(),
    getStayUnits(),
    getPosters(),
    getExperiences(),
    getEcoStrip(),
    getMeals(),
    getGalleryCats(),
    getGallery(),
    getFaqCats(),
    getFaqs(),
    getBooking(),
    getReach(),
    getCta(),
    getTeamMembers(),
  ]);

  return {
    SITE: site,
    HERO_SLIDES: heroSlides,
    HERO: hero,
    FILTERS: filters,
    TYPES: types,
    UNITS: units,
    POSTERS: postersList,
    EXPERIENCE: experiencesList,
    ECO_STRIP: ecoStrip,
    MEALS: mealsList,
    GAL_CATS: galCats,
    GALLERY: galleryItems,
    FAQ_CATS: faqCats,
    FAQ: faqsList,
    BOOKING: booking,
    REACH: reach,
    CTA: cta,
    FAQ_HEAD: getFaqHead(),
    TEAM_HEAD: getTeamHead(),
    DOCS_HEAD: getDocsHead(),
    STAY_HEAD: getStayHead(),
    PACKAGE_HEAD: getPackageHead(),
    EXP_HEAD: getExpHead(),
    FOOD_SUB: getFoodSub(),
    GALLERY_HEAD: getGalleryHead(),
    NAV: getNav(),
    DRAWER: getDrawer(),
    FOOTER_EXPLORE: getFooterExplore(),
    TEAM_MEMBERS: teamMembersList,
  };
}

// Helper functions for static content headings
export function getNav() { return NAV_SEED; }
export function getDrawer() { return DRAWER_SEED; }
export function getFooterExplore() { return FOOTER_EXPLORE_SEED; }
export function getFaqHead() { return FAQ_HEAD_SEED; }
export function getTeamHead() { return TEAM_HEAD_SEED; }
export function getDocsHead() { return DOCS_HEAD_SEED; }
export function getStayHead() { return STAY_HEAD_SEED; }
export function getPackageHead() { return PACKAGE_HEAD_SEED; }
export function getExpHead() { return EXP_HEAD_SEED; }
export function getFoodSub() { return FOOD_SUB_SEED; }
export function getGalleryHead() { return GALLERY_HEAD_SEED; }
