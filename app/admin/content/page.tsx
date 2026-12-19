import { redirect } from 'next/navigation';
import { asc } from 'drizzle-orm';
import { db } from '@/db';
import { stays, posters, experiences, meals, gallery, faqs } from '@/db/schema';
import { resolveCurrentAdmin } from '@/lib/api-guard';
import { canAccessAnyContent, hasPermission } from '@/lib/rbac';
import { getLocale } from '@/lib/bilingual.server';
import { isDatabaseConfigured } from '@/lib/db-error';
import {
  getHero,
  getCta,
  getReach,
  getGalleryCats,
  getFaqCats,
  getStayTypes,
  getPosters,
  getExperiences,
  getMeals,
  getGallery,
  getFaqs,
} from '@/lib/db-content';
import { AdminAccessDenied } from '@/components/admin/AdminAccessDenied';
import {
  ContentManagerClient,
  type DbStayRow,
  type DbPosterRow,
  type DbExperienceRow,
  type DbMealRow,
  type DbGalleryRow,
  type DbFaqRow,
} from '@/components/admin/ContentManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminContentPage() {
  const resolution = await resolveCurrentAdmin();
  const locale = await getLocale();

  if (resolution.status !== 'ok') {
    redirect('/admin/login');
  }

  const { role, permissions } = resolution.admin;
  if (!canAccessAnyContent(role, permissions, 'view') && !hasPermission(role, permissions, 'settings', 'view')) {
    return <AdminAccessDenied locale={locale} />;
  }

  const dbConnected = isDatabaseConfigured();
  const [hero, cta, reach, galCats, faqCats] = await Promise.all([
    getHero(),
    getCta(),
    getReach(),
    getGalleryCats(),
    getFaqCats(),
  ]);

  let staysRows: DbStayRow[] = [];
  let posterRows: DbPosterRow[] = [];
  let expRows: DbExperienceRow[] = [];
  let mealRows: DbMealRow[] = [];
  let galRows: DbGalleryRow[] = [];
  let faqRows: DbFaqRow[] = [];
  let dbUnavailable = !dbConnected;

  if (dbConnected) {
    try {
      const [sDb, pDb, eDb, mDb, gDb, fDb] = await Promise.all([
        db.select().from(stays).orderBy(asc(stays.id)),
        db.select().from(posters).orderBy(asc(posters.id)),
        db.select().from(experiences).orderBy(asc(experiences.id)),
        db.select().from(meals).orderBy(asc(meals.id)),
        db.select().from(gallery).orderBy(asc(gallery.displayOrder), asc(gallery.id)),
        db.select().from(faqs).orderBy(asc(faqs.id)),
      ]);

      staysRows = sDb.map((s) => ({
        id: s.id,
        slug: s.slug,
        cat: s.cat,
        badgeBn: s.badgeBn,
        badgeEn: s.badgeEn,
        icon: s.icon,
        taglineBn: s.taglineBn,
        taglineEn: s.taglineEn,
        descBn: Array.isArray(s.descBn) ? s.descBn.map(String) : ['', ''],
        descEn: Array.isArray(s.descEn) ? s.descEn.map(String) : ['', ''],
        capBn: s.capBn ?? '',
        capEn: s.capEn ?? '',
        attached: Boolean(s.attached),
        washBn: s.washBn ?? '',
        washEn: s.washEn ?? '',
        powerBn: s.powerBn ?? '',
        powerEn: s.powerEn ?? '',
        wifiBn: s.wifiBn ?? '',
        wifiEn: s.wifiEn ?? '',
        chargeBn: s.chargeBn ?? '',
        chargeEn: s.chargeEn ?? '',
        priceAmt: s.priceAmt,
        priceUnitBn: s.priceUnitBn,
        priceUnitEn: s.priceUnitEn,
        pricePrefix: Boolean(s.pricePrefix),
      }));
      posterRows = pDb.map((p) => ({
        id: p.id,
        slug: p.slug,
        bn: p.bn,
        en: p.en,
        hintBn: p.hintBn,
        hintEn: p.hintEn,
      }));
      expRows = eDb.map((e) => ({
        id: e.id,
        photo: e.photo,
        icon: e.icon,
        bnTitle: e.bnTitle,
        enTitle: e.enTitle,
        bnText: e.bnText,
        enText: e.enText,
      }));
      mealRows = mDb.map((m) => ({
        id: m.id,
        icon: m.icon,
        bnTitle: m.bnTitle,
        enTitle: m.enTitle,
        bnTime: m.bnTime,
        enTime: m.enTime,
        bnMenu: m.bnMenu,
        enMenu: m.enMenu,
      }));
      galRows = gDb.map((g, i) => ({
        id: g.id,
        key: g.key,
        cat: g.cat,
        captionBn: g.captionBn ?? '',
        captionEn: g.captionEn ?? '',
        displayOrder: g.displayOrder ?? i,
      }));
      faqRows = fDb.map((f) => ({
        id: f.id,
        faqId: f.faqId,
        cat: f.cat,
        qBn: f.qBn,
        qEn: f.qEn,
        aBn: f.aBn,
        aEn: f.aEn,
      }));
    } catch (error) {
      console.error('Failed to load CMS rows:', error);
      dbUnavailable = true;
    }
  }

  if (staysRows.length === 0) {
    const seedTypes = await getStayTypes();
    staysRows = Object.entries(seedTypes).map(([slug, st]) => ({
      slug,
      cat: st.cat,
      badgeBn: st.badge.bn,
      badgeEn: st.badge.en,
      icon: st.icon,
      taglineBn: st.tagline.bn,
      taglineEn: st.tagline.en,
      descBn: st.desc.map((d) => d.bn),
      descEn: st.desc.map((d) => d.en),
      capBn: st.cap.bn,
      capEn: st.cap.en,
      attached: st.attached,
      washBn: st.wash.bn,
      washEn: st.wash.en,
      powerBn: st.power?.bn ?? '',
      powerEn: st.power?.en ?? '',
      wifiBn: st.wifi.bn,
      wifiEn: st.wifi.en,
      chargeBn: st.charge.bn,
      chargeEn: st.charge.en,
      priceAmt: st.price.amt,
      priceUnitBn: st.price.unit.bn,
      priceUnitEn: st.price.unit.en,
      pricePrefix: st.price.prefix,
    }));
  }
  if (posterRows.length === 0) {
    posterRows = (await getPosters()).map((p) => ({
      slug: p.slug,
      bn: p.title.bn,
      en: p.title.en,
      hintBn: p.hint.bn,
      hintEn: p.hint.en,
    }));
  }
  if (expRows.length === 0) {
    expRows = (await getExperiences()).map((e) => ({
      photo: e.photo,
      icon: e.icon,
      bnTitle: e.title.bn,
      enTitle: e.title.en,
      bnText: e.text.bn,
      enText: e.text.en,
    }));
  }
  if (mealRows.length === 0) {
    mealRows = (await getMeals()).map((m) => ({
      icon: m.icon,
      bnTitle: m.title.bn,
      enTitle: m.title.en,
      bnTime: m.time.bn,
      enTime: m.time.en,
      bnMenu: m.menu.bn,
      enMenu: m.menu.en,
    }));
  }
  if (galRows.length === 0) {
    galRows = (await getGallery()).map((g, i) => ({
      key: g.key,
      cat: g.cat,
      captionBn: g.cap.bn,
      captionEn: g.cap.en,
      displayOrder: i,
    }));
  }
  if (faqRows.length === 0) {
    faqRows = (await getFaqs()).map((f) => ({
      faqId: f.id,
      cat: f.cat,
      qBn: f.q.bn,
      qEn: f.q.en,
      aBn: f.a.bn,
      aEn: f.a.en,
    }));
  }

  return (
    <ContentManagerClient
      initialStays={staysRows}
      initialPosters={posterRows}
      initialExperiences={expRows}
      initialMeals={mealRows}
      initialGallery={galRows}
      initialFaqs={faqRows}
      initialSections={{
        hero: { h1: hero.h1, sub: hero.sub },
        cta,
        reachCallout: reach.callout,
      }}
      galleryCategories={galCats}
      faqCategories={faqCats}
      perms={{
        stays: hasPermission(role, permissions, 'stays', 'view'),
        staysManage: hasPermission(role, permissions, 'stays', 'manage'),
        meals: hasPermission(role, permissions, 'meals', 'view'),
        mealsManage: hasPermission(role, permissions, 'meals', 'manage'),
        gallery: hasPermission(role, permissions, 'gallery', 'view'),
        galleryManage: hasPermission(role, permissions, 'gallery', 'manage'),
        faqs: hasPermission(role, permissions, 'faqs', 'view'),
        faqsManage: hasPermission(role, permissions, 'faqs', 'manage'),
        settings: hasPermission(role, permissions, 'settings', 'view'),
        settingsManage: hasPermission(role, permissions, 'settings', 'manage'),
      }}
      dbUnavailable={dbUnavailable}
      locale={locale}
    />
  );
}