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
} from '@/lib/content';

/**
 * Revalidate time in seconds (1 hour)
 */
export const REVALIDATE_TIME = 3600;

/**
 * Fetch settings from DB with seed fallback
 */
export async function getSettings() {
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'site'));
    if (result.length > 0 && result[0].value) {
      const val = result[0].value;
      return Array.isArray(val) ? val : Object.entries(val as Record<string, Bi>);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch site settings from DB, using seed:', error);
  }
  return SITE_SEED;
}

/**
 * Fetch hero slides from DB with seed fallback
 */
export async function getHeroSlides() {
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'hero_slides'));
    if (result.length > 0 && result[0].value) {
      const val = result[0].value;
      return Array.isArray(val) ? val : Object.entries(val as Record<string, Bi>);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch hero slides from DB, using seed:', error);
  }
  return HERO_SLIDES_SEED;
}

/**
 * Fetch HERO content from DB with seed fallback
 */
export async function getHero() {
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'hero'));
    if (result.length > 0 && result[0].value) {
      const val = result[0].value;
      return Array.isArray(val) ? val : Object.entries(val as Record<string, Bi>);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch hero from DB, using seed:', error);
  }
  return HERO_SEED;
}

/**
 * Fetch FILTERS from DB with seed fallback
 */
function normalizeKeyLabelList(val: unknown): [string, Bi][] {
  if (Array.isArray(val)) {
    return val.map((item) => {
      if (Array.isArray(item)) return item as [string, Bi];
      const obj = item as { key: string; label: [string, string] | Bi };
      const lbl = Array.isArray(obj.label)
        ? { bn: obj.label[0] ?? '', en: obj.label[1] ?? '' }
        : obj.label;
      return [obj.key, lbl];
    });
  }
  if (val && typeof val === 'object') {
    return Object.entries(val as Record<string, Bi>);
  }
  return [];
}

export async function getFilters(): Promise<[string, Bi][]> {
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'filters'));
    if (result.length > 0 && result[0].value) {
      return normalizeKeyLabelList(result[0].value);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch filters from DB, using seed:', error);
  }
  return FILTERS_SEED;
}

/**
 * Fetch all stay types from DB with seed fallback
 */
export async function getStayTypes(): Promise<Record<string, StayType>> {
  try {
    const dbStays = await db.select().from(stays).orderBy(asc(stays.id));
    if (dbStays.length > 0) {
      const types: Record<string, StayType> = {};
      for (const stay of dbStays) {
        const units = await getStayUnitsByStayId(stay.id);
        types[stay.slug] = {
          cat: stay.cat,
          badge: { bn: stay.badgeBn, en: stay.badgeEn },
          icon: stay.icon,
          tagline: { bn: stay.taglineBn, en: stay.taglineEn },
          desc: [
            { bn: (stay.descBn as string[])[0] ?? '', en: (stay.descEn as string[])[0] ?? '' },
            { bn: (stay.descBn as string[])[1] ?? '', en: (stay.descEn as string[])[1] ?? '' },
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
          rows: [],
          extra_know: Array.isArray(stay.extraKnow)
            ? stay.extraKnow.map((k: [string, [string, string]]) => ({ icon: k[0], text: { bn: k[1][0], en: k[1][1] } }))
            : [],
          extra_inc: Array.isArray(stay.extraInc)
            ? stay.extraInc.map((k: [string, [string, string]]) => ({ icon: k[0], text: { bn: k[1][0], en: k[1][1] } }))
            : [],
          poster: stay.slug,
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
 * Fetch stay units for a specific stay type from DB with seed fallback
 */
export async function getStayUnitsByStayId(stayId: number): Promise<StayUnit[]> {
  try {
    const dbUnits = await db
      .select()
      .from(stayUnits)
      .where(eq(stayUnits.stayId, stayId))
      .orderBy(asc(stayUnits.id));
    if (dbUnits.length > 0) {
      return dbUnits.map((u) => ({
        slug: u.slug,
        type: '',
        name: { bn: u.nameBn, en: u.nameEn },
        cap: u.capBn ? { bn: u.capBn, en: u.capEn ?? '' } : undefined,
        rows: (u.rows as StayUnit['rows']) ?? undefined,
        photos: (u.photos as StayUnit['photos']) ?? [],
      }));
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch stay units from DB, using seed:', error);
  }
  return [];
}

/**
 * Fetch all stay units from DB with seed fallback
 */
export async function getStayUnits(): Promise<StayUnit[]> {
  try {
    const dbStays = await db.select().from(stays).orderBy(asc(stays.id));
    const stayIdMap: Record<string, number> = {};
    for (const stay of dbStays) {
      stayIdMap[stay.slug] = stay.id;
    }

    const dbUnits = await db.select().from(stayUnits).orderBy(asc(stayUnits.id));
    if (dbUnits.length > 0) {
      return dbUnits.map((u) => {
        let type = '';
        for (const [slug, id] of Object.entries(stayIdMap)) {
          if (id === u.stayId) {
            type = slug;
            break;
          }
        }
        return {
          slug: u.slug,
          type,
          name: { bn: u.nameBn, en: u.nameEn },
          cap: u.capBn ? { bn: u.capBn, en: u.capEn ?? '' } : undefined,
          rows: (u.rows as StayUnit['rows']) ?? undefined,
          photos: (u.photos as StayUnit['photos']) ?? [],
        };
      });
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch all stay units from DB, using seed:', error);
  }
  return UNITS_SEED;
}

/**
 * Fetch posters from DB with seed fallback
 */
export async function getPosters() {
  try {
    const dbPosters = await db.select().from(posters).orderBy(asc(posters.id));
    if (dbPosters.length > 0) {
      return dbPosters.map((p) => [p.slug, p.bn, p.en, p.hintBn, p.hintEn]);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch posters from DB, using seed:', error);
  }
  return POSTERS_SEED;
}

/**
 * Fetch experiences from DB with seed fallback
 */
export async function getExperiences() {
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
 * Fetch eco strip from DB with seed fallback
 */
export async function getEcoStrip() {
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'eco_strip'));
    if (result.length > 0 && result[0].value) {
      const val = result[0].value;
      return Array.isArray(val) ? val : Object.entries(val as Record<string, Bi>);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch eco strip from DB, using seed:', error);
  }
  return ECO_STRIP_SEED;
}

/**
 * Fetch meals from DB with seed fallback
 */
export async function getMeals() {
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
 * Fetch gallery categories from DB with seed fallback
 */
export async function getGalleryCats() {
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'gallery_cats'));
    if (result.length > 0 && result[0].value) {
      const val = result[0].value;
      return Array.isArray(val) ? val : Object.entries(val as Record<string, Bi>);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch gallery cats from DB, using seed:', error);
  }
  return GAL_CATS_SEED;
}

/**
 * Fetch gallery items from DB with seed fallback
 */
export async function getGallery(): Promise<GalleryItem[]> {
  try {
    const dbGallery = await db.select().from(gallery).orderBy(asc(gallery.displayOrder));
    if (dbGallery.length > 0) {
      return dbGallery.map((g) => ({
        n: String((g.displayOrder ?? 0) + 1).padStart(2, '0'),
        key: g.key,
        cat: g.cat,
        cap: { bn: g.captionBn ?? '', en: g.captionEn ?? '' },
      }));
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch gallery from DB, using seed:', error);
  }
  return GALLERY_SEED;
}

/**
 * Fetch FAQ categories from DB with seed fallback
 */
export async function getFaqCats(): Promise<[string, Bi][]> {
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'faq_cats'));
    if (result.length > 0 && result[0].value) {
      return normalizeKeyLabelList(result[0].value);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch FAQ cats from DB, using seed:', error);
  }
  return FAQ_CATS_SEED;
}

/**
 * Fetch FAQs from DB with seed fallback
 */
export async function getFaqs(): Promise<Faq[]> {
  try {
    const dbFaqs = await db.select().from(faqs).orderBy(asc(faqs.id));
    if (dbFaqs.length > 0) {
      return dbFaqs.map((f) => ({
        cat: f.cat,
        id: f.faqId,
        q: { bn: f.qBn, en: f.qEn },
        a: { bn: f.aBn, en: f.aEn },
      }));
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch FAQs from DB, using seed:', error);
  }
  return FAQ_SEED;
}

/**
 * Fetch booking content from DB with seed fallback
 */
export async function getBooking() {
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'booking'));
    if (result.length > 0 && result[0].value) {
      const val = result[0].value;
      return Array.isArray(val) ? val : Object.entries(val as Record<string, Bi>);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch booking from DB, using seed:', error);
  }
  return BOOKING_SEED;
}

/**
 * Fetch reach content from DB with seed fallback
 */
export async function getReach() {
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'reach'));
    if (result.length > 0 && result[0].value) {
      const val = result[0].value;
      return Array.isArray(val) ? val : Object.entries(val as Record<string, Bi>);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch reach from DB, using seed:', error);
  }
  return REACH_SEED;
}

/**
 * Fetch CTA from DB with seed fallback
 */
export async function getCta() {
  try {
    const result = await db.select().from(settings).where(eq(settings.key, 'cta'));
    if (result.length > 0 && result[0].value) {
      const val = result[0].value;
      return Array.isArray(val) ? val : Object.entries(val as Record<string, Bi>);
    }
  } catch (error) {
    console.warn('[db-content] Failed to fetch CTA from DB, using seed:', error);
  }
  return CTA_SEED;
}

/**
 * Fetch team members from DB with seed fallback
 */
export async function getTeamMembers() {
  try {
    const dbTeam = await db.select().from(teamMembers).orderBy(asc(teamMembers.displayOrder));
    if (dbTeam.length > 0) {
      return dbTeam.map((t) => ({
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
 * Get all page content in one call (for homepage)
 */
export async function getPageContent() {
  const [
    site,
    heroSlides,
    hero,
    filters,
    types,
    units,
    posters,
    experiences,
    ecoStrip,
    meals,
    galCats,
    galleryItems,
    faqCats,
    faqs,
    booking,
    reach,
    cta,
    faqHead,
    teamHead,
    docsHead,
    stayHead,
    packageHead,
    expHead,
    foodSub,
    galleryHead,
    nav,
    drawer,
    footerExplore,
    teamMembers,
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
    getFaqHead(),
    getTeamHead(),
    getDocsHead(),
    getStayHead(),
    getPackageHead(),
    getExpHead(),
    getFoodSub(),
    getGalleryHead(),
    getNav(),
    getDrawer(),
    getFooterExplore(),
    getTeamMembers(),
  ]);

  return {
    SITE: site,
    HERO_SLIDES: heroSlides,
    HERO: hero,
    FILTERS: filters,
    TYPES: types,
    UNITS: units,
    POSTERS: posters,
    EXPERIENCE: experiences,
    ECO_STRIP: ecoStrip,
    MEALS: meals,
    GAL_CATS: galCats,
    GALLERY: galleryItems,
    FAQ_CATS: faqCats,
    FAQ: faqs,
    BOOKING: booking,
    REACH: reach,
    CTA: cta,
    FAQ_HEAD: faqHead,
    TEAM_HEAD: teamHead,
    DOCS_HEAD: docsHead,
    STAY_HEAD: stayHead,
    PACKAGE_HEAD: packageHead,
    EXP_HEAD: expHead,
    FOOD_SUB: foodSub,
    GALLERY_HEAD: galleryHead,
    NAV: nav,
    DRAWER: drawer,
    FOOTER_EXPLORE: footerExplore,
    TEAM_MEMBERS: teamMembers,
  };
}

// Helper functions for static content that doesn't need DB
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