import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { eq, type InferInsertModel } from 'drizzle-orm';
type StayInsert = InferInsertModel<typeof schema.stays>;
import * as schema from '../db/schema';
import fs from 'fs';
import path from 'path';
import 'dotenv/config';

// Faithful data export — run `py scripts/export_data.py` first to (re)generate.
type Pair = [string, string];
interface SeedStay {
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
  rows: [Pair, number, Pair | null, boolean][];
  extra_know: [string, Pair][];
  extra_inc: [string, Pair][];
}
interface SeedUnit {
  slug: string;
  type: string;
  name: Pair;
  photos: string[];
  cap: Pair | null;
  rows: [Pair, number, Pair | null, boolean][] | null;
}
interface SeedGallery {
  key: string;
  cat: string;
  caption: Pair | null;
}
interface SeedFaq {
  cat: string;
  faq_id: string;
  q: Pair;
  a: Pair;
}
interface SeedCats {
  key: string;
  label: Pair;
}
interface SeedData {
  site: Record<string, string>;
  stays: SeedStay[];
  units: SeedUnit[];
  posters: string[][];
  meals: string[][];
  experiences: string[][];
  gallery: SeedGallery[];
  gallery_cats: SeedCats[];
  faqs: SeedFaq[];
  faq_cats: SeedCats[];
}

const seedData = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'seed_data.json'), 'utf-8'),
) as SeedData;

const url = new URL(process.env.DATABASE_URL!);
const pool = mysql.createPool({
  host: url.hostname,
  port: url.port ? Number(url.port) : 3306,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ''),
  waitForConnections: true,
  connectionLimit: 5,
});
const db = drizzle(pool, { schema, mode: 'default' });

function t2(v: any): [string, string] | null {
  return v ? [v[0], v[1]] : null;
}

async function seed() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set. Add it to .env (or export it) before seeding.');
    process.exit(1);
  }

  console.log('Seeding database...');

  // --- Clear content tables so re-seeding is idempotent ---
  // stay_units must go before stays (FK).
  await db.delete(schema.stayUnits);
  await db.delete(schema.stays);
  await db.delete(schema.posters);
  await db.delete(schema.meals);
  await db.delete(schema.experiences);
  await db.delete(schema.gallery);
  await db.delete(schema.faqs);

  // Settings: keep only the keys we manage here; drop the rest of that namespace.
  const managedSettingKeys = ['site', 'gallery_cats', 'faq_cats'];
  const existingSettings = await db.select().from(schema.settings);
  for (const s of existingSettings) {
    if (managedSettingKeys.includes(s.key)) {
      await db.delete(schema.settings).where(eq(schema.settings.key, s.key));
    }
  }

  // --- Settings ---
  await db.insert(schema.settings).values([
    { key: 'site', value: seedData.site },
    { key: 'gallery_cats', value: seedData.gallery_cats },
    { key: 'faq_cats', value: seedData.faq_cats },
  ]);

  // --- Stays + stay_units ---
  const stayIds: Record<string, number> = {};
  for (const stay of seedData.stays) {
    const cap = t2(stay.cap);
    const row: StayInsert = {
      slug: stay.slug,
        cat: stay.cat,
        badgeBn: stay.badge[0],
        badgeEn: stay.badge[1],
        icon: stay.icon,
        taglineBn: stay.tagline[0],
        taglineEn: stay.tagline[1],
        descBn: stay.desc[0],
        descEn: stay.desc[1],
        capBn: cap ? cap[0] : null,
        capEn: cap ? cap[1] : null,
        attached: stay.attached ?? false,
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
        pricePrefix: stay.price.prefix ?? false,
        extraKnow: stay.extra_know?.length ? stay.extra_know : null,
        extraInc: stay.extra_inc?.length ? stay.extra_inc : null,
    };
    const insert = await db.insert(schema.stays).values(row);
    stayIds[stay.slug] = insert[0].insertId;
  }

  for (const unit of seedData.units) {
    const cap = t2(unit.cap);
    await db.insert(schema.stayUnits).values({
      stayId: stayIds[unit.type],
      slug: unit.slug,
      nameBn: unit.name[0],
      nameEn: unit.name[1],
      photos: unit.photos ?? [],
      capBn: cap ? cap[0] : null,
      capEn: cap ? cap[1] : null,
      rows: unit.rows?.length ? unit.rows : null,
    });
  }

  // --- Posters ---
  for (const p of seedData.posters) {
    await db.insert(schema.posters).values({
      slug: p[0],
      bn: p[1],
      en: p[2],
      hintBn: p[3],
      hintEn: p[4],
    });
  }

  // --- Meals ---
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

  // --- Experiences ---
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

  // --- Gallery ---
  for (const [i, g] of seedData.gallery.entries()) {
    const cap = t2(g.caption);
    await db.insert(schema.gallery).values({
      key: g.key,
      cat: g.cat,
      captionBn: cap ? cap[0] : null,
      captionEn: cap ? cap[1] : null,
      displayOrder: i,
    });
  }

  // --- FAQs ---
  for (const f of seedData.faqs) {
    await db.insert(schema.faqs).values({
      cat: f.cat,
      faqId: f.faq_id,
      qBn: f.q[0],
      qEn: f.q[1],
      aBn: f.a[0],
      aEn: f.a[1],
    });
  }

  // --- Initial Super Admin bootstrap (env-driven, preserves existing accounts) ---
  const superEmailRaw = process.env.SUPER_ADMIN_EMAIL?.trim();
  const superPasswordRaw = process.env.SUPER_ADMIN_PASSWORD;
  const superName = process.env.SUPER_ADMIN_NAME?.trim() || 'Super Admin';
  let seededSuperAdmin = false;

  if (superEmailRaw && superPasswordRaw) {
    const email = superEmailRaw.toLowerCase();
    const { hashPassword, validatePasswordStrength } = await import('../lib/password');
    const { getPresetPermissions } = await import('../lib/rbac');

    const strength = validatePasswordStrength(superPasswordRaw);
    if (!strength.ok) {
      throw new Error(`SUPER_ADMIN_PASSWORD rejected: ${strength.error}`);
    }

    const passwordHash = await hashPassword(superPasswordRaw);
    const permissions = getPresetPermissions('super_admin');
    const existing = await db
      .select()
      .from(schema.adminUsers)
      .where(eq(schema.adminUsers.email, email))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(schema.adminUsers).values({
        name: superName,
        email,
        passwordHash,
        role: 'super_admin',
        permissions,
        isActive: true,
        tokenVersion: 1,
        mustChangePassword: false,
      });
      seededSuperAdmin = true;
    } else {
      await db
        .update(schema.adminUsers)
        .set({
          name: superName,
          role: 'super_admin',
          permissions,
          isActive: true,
          updatedAt: new Date(),
        })
        .where(eq(schema.adminUsers.id, existing[0].id));
      seededSuperAdmin = true;
    }
  } else {
    console.warn(
      'Skipping Super Admin bootstrap: set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in .env to create the initial Super Admin.',
    );
  }

  console.log(
    `Seeding complete! stays=${seedData.stays.length} units=${seedData.units.length} ` +
      `posters=${seedData.posters.length} meals=${seedData.meals.length} ` +
      `experiences=${seedData.experiences.length} gallery=${seedData.gallery.length} ` +
      `faqs=${seedData.faqs.length} superAdminSeeded=${seededSuperAdmin}`,
  );
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
