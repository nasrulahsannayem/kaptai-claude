import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import fs from 'node:fs';
import path from 'node:path';
import { inArray } from 'drizzle-orm';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { logAdminAudit, requireAuthenticatedAdmin } from '@/lib/api-guard';
import { isDatabaseConfigured, isDbUnavailableError } from '@/lib/db-error';
import { hasPermission } from '@/lib/rbac';
import { sanitizeFaqHtml } from '@/lib/safe-html';

type Pair = [string, string];
interface SeedData {
  site: Record<string, string>;
  stays: Array<{
    slug: string;
    cat: string;
    badge: Pair;
    icon: string;
    tagline: Pair;
    desc: [string[], string[]];
    cap: Pair | null;
    attached: boolean;
    wash: Pair | null;
    power: Pair | null;
    wifi: Pair | null;
    charge: Pair | null;
    price: { amt: number; unit: Pair; prefix: boolean };
    extra_know?: [string, Pair][];
    extra_inc?: [string, Pair][];
  }>;
  units: Array<{
    slug: string;
    type: string;
    name: Pair;
    photos: string[];
    cap: Pair | null;
    rows: [Pair, number, Pair | null, boolean][] | null;
  }>;
  posters: string[][];
  meals: string[][];
  experiences: string[][];
  gallery: Array<{ key: string; cat: string; caption: Pair | null }>;
  gallery_cats: Array<{ key: string; label: Pair }>;
  faqs: Array<{ cat: string; faq_id: string; q: Pair; a: Pair }>;
  faq_cats: Array<{ key: string; label: Pair }>;
}

/**
 * Safe server-side reseed strictly from `scripts/seed_data.json`.
 * Only refreshes CMS content tables (`settings` managed keys, `stays`, `stay_units`,
 * `posters`, `meals`, `experiences`, `gallery`, `faqs`).
 * NEVER touches `bookings`, `admin_users`, `admin_audit_logs`, `team_members`, or legacy tables.
 */
export async function POST(request: Request) {
  const authResult = await requireAuthenticatedAdmin();
  if (authResult.response) return authResult.response;
  if (!hasPermission(authResult.admin.role, authResult.admin.permissions, 'settings', 'manage')) {
    return NextResponse.json(
      { success: false, code: 'FORBIDDEN', error: 'Forbidden: insufficient permissions' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    if (body?.confirm !== true) {
      return NextResponse.json(
        { success: false, error: 'Explicit confirmation is required to reseed content tables' },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }

    const seedPath = path.resolve(process.cwd(), 'scripts', 'seed_data.json');
    const seedData = JSON.parse(fs.readFileSync(seedPath, 'utf-8')) as SeedData;

    // Delete in FK-safe order (content tables only)
    await db.delete(schema.stayUnits);
    await db.delete(schema.stays);
    await db.delete(schema.posters);
    await db.delete(schema.meals);
    await db.delete(schema.experiences);
    await db.delete(schema.gallery);
    await db.delete(schema.faqs);
    await db
      .delete(schema.settings)
      .where(inArray(schema.settings.key, ['site', 'gallery_cats', 'faq_cats']));

    await db.insert(schema.settings).values([
      { key: 'site', value: seedData.site },
      { key: 'gallery_cats', value: seedData.gallery_cats },
      { key: 'faq_cats', value: seedData.faq_cats },
    ]);

    const stayIds: Record<string, number> = {};
    for (const stay of seedData.stays) {
      const insert = await db.insert(schema.stays).values({
        slug: stay.slug,
        cat: stay.cat,
        badgeBn: stay.badge[0],
        badgeEn: stay.badge[1],
        icon: stay.icon,
        taglineBn: stay.tagline[0],
        taglineEn: stay.tagline[1],
        descBn: stay.desc[0],
        descEn: stay.desc[1],
        capBn: stay.cap ? stay.cap[0] : null,
        capEn: stay.cap ? stay.cap[1] : null,
        attached: Boolean(stay.attached),
        washBn: stay.wash ? stay.wash[0] : null,
        washEn: stay.wash ? stay.wash[1] : null,
        powerBn: stay.power ? stay.power[0] : null,
        powerEn: stay.power ? stay.power[1] : null,
        wifiBn: stay.wifi ? stay.wifi[0] : null,
        wifiEn: stay.wifi ? stay.wifi[1] : null,
        chargeBn: stay.charge ? stay.charge[0] : null,
        chargeEn: stay.charge ? stay.charge[1] : null,
        priceAmt: stay.price.amt,
        priceUnitBn: stay.price.unit[0],
        priceUnitEn: stay.price.unit[1],
        pricePrefix: Boolean(stay.price.prefix),
        extraKnow: stay.extra_know?.length ? stay.extra_know : null,
        extraInc: stay.extra_inc?.length ? stay.extra_inc : null,
      });
      stayIds[stay.slug] = insert[0].insertId;
    }

    for (const unit of seedData.units) {
      await db.insert(schema.stayUnits).values({
        stayId: stayIds[unit.type],
        slug: unit.slug,
        nameBn: unit.name[0],
        nameEn: unit.name[1],
        photos: unit.photos ?? [],
        capBn: unit.cap ? unit.cap[0] : null,
        capEn: unit.cap ? unit.cap[1] : null,
        rows: unit.rows?.length ? unit.rows : null,
      });
    }

    for (const p of seedData.posters) {
      await db.insert(schema.posters).values({
        slug: p[0],
        bn: p[1],
        en: p[2],
        hintBn: p[3],
        hintEn: p[4],
      });
    }

    for (const m of seedData.meals) {
      await db.insert(schema.meals).values({
        icon: m[0],
        bnTitle: m[1],
        enTitle: m[2],
        bnTime: m[3],
        enTime: m[4],
        bnMenu: m[5],
        enMenu: m[6],
      });
    }

    for (const e of seedData.experiences) {
      await db.insert(schema.experiences).values({
        photo: e[0],
        icon: e[1],
        bnTitle: e[2],
        enTitle: e[3],
        bnText: e[4],
        enText: e[5],
      });
    }

    for (const [i, g] of seedData.gallery.entries()) {
      await db.insert(schema.gallery).values({
        key: g.key,
        cat: g.cat,
        captionBn: g.caption ? g.caption[0] : null,
        captionEn: g.caption ? g.caption[1] : null,
        displayOrder: i,
      });
    }

    for (const f of seedData.faqs) {
      await db.insert(schema.faqs).values({
        cat: f.cat,
        faqId: f.faq_id,
        qBn: f.q[0],
        qEn: f.q[1],
        aBn: sanitizeFaqHtml(f.a[0]),
        aEn: sanitizeFaqHtml(f.a[1]),
      });
    }

    revalidatePath('/');
    await logAdminAudit({
      actorUserId: authResult.admin.id,
      action: 'content_reseeded',
      summary: `Reseeded content tables from seed_data.json (stays=${seedData.stays.length}, meals=${seedData.meals.length}, gallery=${seedData.gallery.length}, faqs=${seedData.faqs.length})`,
    });

    return NextResponse.json({
      success: true,
      data: {
        stays: seedData.stays.length,
        units: seedData.units.length,
        posters: seedData.posters.length,
        meals: seedData.meals.length,
        experiences: seedData.experiences.length,
        gallery: seedData.gallery.length,
        faqs: seedData.faqs.length,
      },
    });
  } catch (error: unknown) {
    console.error('[api/admin/reseed] POST error:', error);
    if (isDbUnavailableError(error)) {
      return NextResponse.json(
        { success: false, code: 'DB_UNAVAILABLE', error: 'Database is currently unavailable' },
        { status: 503 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to reseed content' }, { status: 500 });
  }
}
