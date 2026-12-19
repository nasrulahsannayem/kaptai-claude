'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, RefreshCw, X } from 'lucide-react';
import type { Locale } from '@/lib/bilingual';
import type { Bi } from '@/lib/content';

export interface DbStayRow {
  id?: number;
  slug: string;
  cat: string;
  badgeBn: string;
  badgeEn: string;
  icon: string;
  taglineBn: string;
  taglineEn: string;
  descBn: string[];
  descEn: string[];
  capBn: string;
  capEn: string;
  attached: boolean;
  washBn: string;
  washEn: string;
  powerBn: string;
  powerEn: string;
  wifiBn: string;
  wifiEn: string;
  chargeBn: string;
  chargeEn: string;
  priceAmt: number;
  priceUnitBn: string;
  priceUnitEn: string;
  pricePrefix: boolean;
}

export interface DbPosterRow {
  id?: number;
  slug: string;
  bn: string;
  en: string;
  hintBn: string;
  hintEn: string;
}

export interface DbExperienceRow {
  id?: number;
  photo: string;
  icon: string;
  bnTitle: string;
  enTitle: string;
  bnText: string;
  enText: string;
}

export interface DbMealRow {
  id?: number;
  icon: string;
  bnTitle: string;
  enTitle: string;
  bnTime: string;
  enTime: string;
  bnMenu: string;
  enMenu: string;
}

export interface DbGalleryRow {
  id?: number;
  key: string;
  cat: string;
  captionBn: string;
  captionEn: string;
  displayOrder: number;
}

export interface DbFaqRow {
  id?: number;
  faqId: string;
  cat: string;
  qBn: string;
  qEn: string;
  aBn: string;
  aEn: string;
}

export interface SectionDefaults {
  hero: { h1: Bi; sub: Bi };
  cta: Bi;
  reachCallout: Bi;
}

export interface ContentPermissions {
  stays: boolean;
  staysManage: boolean;
  meals: boolean;
  mealsManage: boolean;
  gallery: boolean;
  galleryManage: boolean;
  faqs: boolean;
  faqsManage: boolean;
  settings: boolean;
  settingsManage: boolean;
}

interface ContentManagerClientProps {
  initialStays: DbStayRow[];
  initialPosters: DbPosterRow[];
  initialExperiences: DbExperienceRow[];
  initialMeals: DbMealRow[];
  initialGallery: DbGalleryRow[];
  initialFaqs: DbFaqRow[];
  initialSections: SectionDefaults;
  galleryCategories: [string, Bi][];
  faqCategories: [string, Bi][];
  perms: ContentPermissions;
  dbUnavailable: boolean;
  locale: Locale;
}

type TabKey = 'stays' | 'posters' | 'experiences' | 'meals' | 'gallery' | 'faqs' | 'sections';

export function ContentManagerClient({
  initialStays,
  initialPosters,
  initialExperiences,
  initialMeals,
  initialGallery,
  initialFaqs,
  initialSections,
  galleryCategories,
  faqCategories,
  perms,
  dbUnavailable,
  locale,
}: ContentManagerClientProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  const tabs = useMemo(
    () =>
      (
        [
          { key: 'stays', label: { bn: 'স্টে টাইপ', en: 'Stays' }, visible: perms.stays },
          { key: 'posters', label: { bn: 'প্যাকেজ পোস্টার', en: 'Posters' }, visible: perms.stays },
          { key: 'experiences', label: { bn: 'অভিজ্ঞতা', en: 'Experiences' }, visible: perms.stays },
          { key: 'meals', label: { bn: 'খাবার', en: 'Meals' }, visible: perms.meals },
          { key: 'gallery', label: { bn: 'গ্যালারি', en: 'Gallery' }, visible: perms.gallery },
          { key: 'faqs', label: { bn: 'প্রশ্নোত্তর', en: 'FAQs' }, visible: perms.faqs },
          { key: 'sections', label: { bn: 'হিরো ও সেকশন', en: 'Hero & Copy' }, visible: perms.settings },
        ] as Array<{ key: TabKey; label: Bi; visible: boolean }>
      ).filter((x) => x.visible),
    [perms]
  );

  const [activeTab, setActiveTab] = useState<TabKey>(tabs[0]?.key ?? 'stays');
  const [staysList, setStaysList] = useState<DbStayRow[]>(initialStays);
  const [postersList, setPostersList] = useState<DbPosterRow[]>(initialPosters);
  const [expList, setExpList] = useState<DbExperienceRow[]>(initialExperiences);
  const [mealsList, setMealsList] = useState<DbMealRow[]>(initialMeals);
  const [galleryList, setGalleryList] = useState<DbGalleryRow[]>(initialGallery);
  const [faqsList, setFaqsList] = useState<DbFaqRow[]>(initialFaqs);
  const [heroForm, setHeroForm] = useState(initialSections.hero);
  const [ctaForm, setCtaForm] = useState(initialSections.cta);

  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Filters
  const [galCatFilter, setGalCatFilter] = useState('all');
  const [faqCatFilter, setFaqCatFilter] = useState('all');

  // Editors
  const [stayModal, setStayModal] = useState<DbStayRow | null>(null);
  const [posterModal, setPosterModal] = useState<DbPosterRow | null>(null);
  const [expModal, setExpModal] = useState<DbExperienceRow | null>(null);
  const [mealModal, setMealModal] = useState<DbMealRow | null>(null);
  const [galleryModal, setGalleryModal] = useState<DbGalleryRow | null>(null);
  const [faqModal, setFaqModal] = useState<DbFaqRow | null>(null);

  // Reseed confirmation modal
  const [reseedOpen, setReseedOpen] = useState(false);
  const [reseeding, setReseeding] = useState(false);

  async function saveEntity(
    endpoint: string,
    payload: Record<string, unknown>,
    isEdit: boolean,
    onSuccess: (id?: number) => void
  ) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(endpoint, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ kind: 'err', msg: json.error || 'Failed to save changes' });
        return false;
      }
      onSuccess(json.data?.id);
      setFeedback({
        kind: 'ok',
        msg: t({ bn: 'পরিবর্তন সফলভাবে সংরক্ষিত হয়েছে।', en: 'Changes saved and published.' }),
      });
      return true;
    } catch {
      setFeedback({ kind: 'err', msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }) });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntity(endpoint: string, id: number | undefined, onDeleted: () => void) {
    if (!id) {
      setFeedback({
        kind: 'err',
        msg: t({ bn: 'সিড প্রিভিউ ডেটা মুছতে প্রথমে ডেটাবেস রি-সিড করুন।', en: 'Run Re-seed Database first to edit/delete DB records.' }),
      });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`${endpoint}?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ kind: 'err', msg: json.error || 'Failed to delete item' });
        return;
      }
      onDeleted();
      setFeedback({
        kind: 'ok',
        msg: t({ bn: 'আইটেমটি মুছে ফেলা হয়েছে।', en: 'Item deleted.' }),
      });
    } catch {
      setFeedback({ kind: 'err', msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }) });
    } finally {
      setSaving(false);
    }
  }

  async function saveSections(e: FormEvent) {
    e.preventDefault();
    if (!perms.settingsManage) return;
    setSaving(true);
    setFeedback(null);
    try {
      const [r1, r2] = await Promise.all([
        fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'hero', value: heroForm }),
        }),
        fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: 'cta', value: ctaForm }),
        }),
      ]);
      const [j1, j2] = await Promise.all([r1.json(), r2.json()]);
      if (!r1.ok || !j1.success || !r2.ok || !j2.success) {
        setFeedback({ kind: 'err', msg: j1.error || j2.error || 'Failed to update sections' });
        return;
      }
      setFeedback({
        kind: 'ok',
        msg: t({ bn: 'হিরো ও CTA কন্টেন্ট আপডেট হয়েছে।', en: 'Hero & CTA copy saved.' }),
      });
    } catch {
      setFeedback({ kind: 'err', msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }) });
    } finally {
      setSaving(false);
    }
  }

  async function handleReseed() {
    setReseeding(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/reseed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: true }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ kind: 'err', msg: json.error || 'Reseed failed' });
        setReseedOpen(false);
        return;
      }
      setReseedOpen(false);
      setFeedback({
        kind: 'ok',
        msg: t({
          bn: `ডেটাবেস রি-সিড সম্পন্ন হয়েছে (${json.data?.stays ?? 0} স্টে, ${json.data?.gallery ?? 0} গ্যালারি, ${json.data?.faqs ?? 0} FAQ)।`,
          en: `Database reseeded (${json.data?.stays ?? 0} stays, ${json.data?.gallery ?? 0} gallery, ${json.data?.faqs ?? 0} FAQs).`,
        }),
      });
      window.location.reload();
    } catch {
      setFeedback({ kind: 'err', msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }) });
    } finally {
      setReseeding(false);
    }
  }

  const filteredGallery = useMemo(
    () => (galCatFilter === 'all' ? galleryList : galleryList.filter((g) => g.cat === galCatFilter)),
    [galleryList, galCatFilter]
  );

  const filteredFaqs = useMemo(
    () => (faqCatFilter === 'all' ? faqsList : faqsList.filter((f) => f.cat === faqCatFilter)),
    [faqsList, faqCatFilter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-medium text-slate-900">
            {t({ bn: 'কন্টেন্ট ম্যানেজমেন্ট (CMS)', en: 'Content Management (CMS)' })}
          </h1>
          <p className="text-sm text-slate-600 mt-1 mb-0">
            {t({
              bn: 'এখান থেকে স্টে, পোস্টার, অভিজ্ঞতা, খাবার, গ্যালারি ও প্রশ্নোত্তর সরাসরি আপডেট করুন।',
              en: 'Edit stays, package posters, experiences, meals, gallery photos, and FAQs live.',
            })}
          </p>
        </div>

        {perms.settingsManage && (
          <button
            type="button"
            disabled={dbUnavailable}
            onClick={() => setReseedOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 disabled:opacity-50"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>{t({ bn: 'ডেটাবেস রি-সিড', en: 'Re-seed Database' })}</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-lg border text-sm ${
            feedback.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
          role={feedback.kind === 'err' ? 'alert' : 'status'}
        >
          {feedback.msg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 border-b border-slate-200" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-t-lg whitespace-nowrap transition-colors ${
              activeTab === tab.key
                ? 'bg-white border border-b-white border-slate-200 text-emerald-800 -mb-px'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label[locale]}
          </button>
        ))}
      </div>

      {/* STAYS TAB */}
      {activeTab === 'stays' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'থাকার ধরন', en: 'Stay Types' })} ({staysList.length})
            </h2>
            {perms.staysManage && (
              <button
                type="button"
                disabled={dbUnavailable}
                onClick={() =>
                  setStayModal({
                    slug: '',
                    cat: 'cottage',
                    badgeBn: '',
                    badgeEn: '',
                    icon: 'home',
                    taglineBn: '',
                    taglineEn: '',
                    descBn: ['', ''],
                    descEn: ['', ''],
                    capBn: '',
                    capEn: '',
                    attached: true,
                    washBn: '',
                    washEn: '',
                    powerBn: 'সোলার লাইট ও ফ্যান',
                    powerEn: 'Solar lights & fan',
                    wifiBn: 'স্টারলিংক ওয়াইফাই',
                    wifiEn: 'Starlink Wi-Fi',
                    chargeBn: 'সোলার পয়েন্ট',
                    chargeEn: 'Solar charging point',
                    priceAmt: 2500,
                    priceUnitBn: 'প্রতি রাত / জন',
                    priceUnitEn: 'per night / person',
                    pricePrefix: false,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {t({ bn: 'নতুন স্টে', en: 'Add Stay' })}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {staysList.map((s) => (
              <div key={s.slug} className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{locale === 'bn' ? s.badgeBn : s.badgeEn}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">{s.slug}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 mb-1">{locale === 'bn' ? s.taglineBn : s.taglineEn}</p>
                  <div className="text-sm font-medium text-emerald-700 tabular-nums">
                    ৳{s.priceAmt} · {locale === 'bn' ? s.priceUnitBn : s.priceUnitEn}
                  </div>
                </div>
                {perms.staysManage && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={dbUnavailable}
                      onClick={() => setStayModal(s)}
                      className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-40"
                      aria-label={`Edit ${s.slug}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={dbUnavailable || !s.id}
                      onClick={() =>
                        void deleteEntity('/api/admin/stays', s.id, () =>
                          setStaysList((prev) => prev.filter((x) => x.slug !== s.slug))
                        )
                      }
                      className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-40"
                      aria-label={`Delete ${s.slug}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* POSTERS TAB */}
      {activeTab === 'posters' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'প্যাকেজ পোস্টার কার্ড', en: 'Package Posters' })} ({postersList.length})
            </h2>
            {perms.staysManage && (
              <button
                type="button"
                disabled={dbUnavailable}
                onClick={() => setPosterModal({ slug: '', bn: '', en: '', hintBn: '', hintEn: '' })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                {t({ bn: 'নতুন পোস্টার', en: 'Add Poster' })}
              </button>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {postersList.map((p) => (
              <div key={p.slug} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-medium text-slate-900">
                    {locale === 'bn' ? p.bn : p.en}{' '}
                    <span className="text-xs font-mono text-slate-400">({p.slug})</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{locale === 'bn' ? p.hintBn : p.hintEn}</div>
                </div>
                {perms.staysManage && (
                  <div className="flex items-center gap-1">
                    <button type="button" disabled={dbUnavailable} onClick={() => setPosterModal(p)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-40" aria-label={`Edit ${p.slug}`}>
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" disabled={dbUnavailable || !p.id} onClick={() => void deleteEntity('/api/admin/posters', p.id, () => setPostersList((prev) => prev.filter((x) => x.slug !== p.slug)))} className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-40" aria-label={`Delete ${p.slug}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EXPERIENCES TAB */}
      {activeTab === 'experiences' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'অভিজ্ঞতা ও এক্টিভিটি', en: 'Experiences' })} ({expList.length})
            </h2>
            {perms.staysManage && (
              <button
                type="button"
                disabled={dbUnavailable}
                onClick={() => setExpModal({ photo: 'act-swim', icon: 'waves', bnTitle: '', enTitle: '', bnText: '', enText: '' })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                {t({ bn: 'নতুন অভিজ্ঞতা', en: 'Add Experience' })}
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {expList.map((ex, i) => (
              <div key={ex.id ?? `${ex.photo}-${i}`} className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium text-slate-900">{locale === 'bn' ? ex.bnTitle : ex.enTitle}</div>
                  <p className="text-xs text-slate-600 mt-1 mb-0">{locale === 'bn' ? ex.bnText : ex.enText}</p>
                </div>
                {perms.staysManage && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" disabled={dbUnavailable} onClick={() => setExpModal(ex)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-40" aria-label={`Edit ${ex.enTitle}`}>
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" disabled={dbUnavailable || !ex.id} onClick={() => void deleteEntity('/api/admin/experiences', ex.id, () => setExpList((prev) => prev.filter((x) => x.id !== ex.id)))} className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-40" aria-label={`Delete ${ex.enTitle}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MEALS TAB */}
      {activeTab === 'meals' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'খাবার চার্ট', en: 'Meal Schedule' })} ({mealsList.length})
            </h2>
            {perms.mealsManage && (
              <button
                type="button"
                disabled={dbUnavailable}
                onClick={() => setMealModal({ icon: 'clock', bnTitle: '', enTitle: '', bnTime: '', enTime: '', bnMenu: '', enMenu: '' })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                {t({ bn: 'নতুন মিল', en: 'Add Meal' })}
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mealsList.map((m, i) => (
              <div key={m.id ?? `${m.enTitle}-${i}`} className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-emerald-700">{locale === 'bn' ? m.bnTime : m.enTime}</div>
                  <div className="font-medium text-slate-900 mt-0.5">{locale === 'bn' ? m.bnTitle : m.enTitle}</div>
                  <p className="text-xs text-slate-600 mt-1 mb-0">{locale === 'bn' ? m.bnMenu : m.enMenu}</p>
                </div>
                {perms.mealsManage && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" disabled={dbUnavailable} onClick={() => setMealModal(m)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-40" aria-label={`Edit ${m.enTitle}`}>
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" disabled={dbUnavailable || !m.id} onClick={() => void deleteEntity('/api/admin/meals', m.id, () => setMealsList((prev) => prev.filter((x) => x.id !== m.id)))} className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-40" aria-label={`Delete ${m.enTitle}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GALLERY TAB */}
      {activeTab === 'gallery' && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setGalCatFilter('all')} className={`px-3 py-1.5 text-xs rounded-lg border ${galCatFilter === 'all' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'}`}>
                {t({ bn: 'সব', en: 'All' })} ({galleryList.length})
              </button>
              {galleryCategories.map(([cat, lbl]) => (
                <button key={cat} type="button" onClick={() => setGalCatFilter(cat)} className={`px-3 py-1.5 text-xs rounded-lg border ${galCatFilter === cat ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'}`}>
                  {lbl[locale]}
                </button>
              ))}
            </div>
            {perms.galleryManage && (
              <button
                type="button"
                disabled={dbUnavailable}
                onClick={() => setGalleryModal({ key: '', cat: galleryCategories[0]?.[0] ?? 'lake', captionBn: '', captionEn: '', displayOrder: galleryList.length })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                {t({ bn: 'নতুন ছবি', en: 'Add Photo' })}
              </button>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {filteredGallery.map((g, i) => (
              <div key={g.id ?? `${g.cat}-${g.key}-${i}`} className="p-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">
                    {locale === 'bn' ? g.captionBn || g.key : g.captionEn || g.key}
                  </div>
                  <div className="text-xs text-slate-500 font-mono">
                    {g.cat} · {g.key} · #{g.displayOrder}
                  </div>
                </div>
                {perms.galleryManage && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" disabled={dbUnavailable} onClick={() => setGalleryModal(g)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-40" aria-label={`Edit ${g.key}`}>
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" disabled={dbUnavailable || !g.id} onClick={() => void deleteEntity('/api/admin/gallery', g.id, () => setGalleryList((prev) => prev.filter((x) => x.id !== g.id)))} className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-40" aria-label={`Delete ${g.key}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQS TAB */}
      {activeTab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setFaqCatFilter('all')} className={`px-3 py-1.5 text-xs rounded-lg border ${faqCatFilter === 'all' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'}`}>
                {t({ bn: 'সব', en: 'All' })} ({faqsList.length})
              </button>
              {faqCategories.map(([cat, lbl]) => (
                <button key={cat} type="button" onClick={() => setFaqCatFilter(cat)} className={`px-3 py-1.5 text-xs rounded-lg border ${faqCatFilter === cat ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'}`}>
                  {lbl[locale]}
                </button>
              ))}
            </div>
            {perms.faqsManage && (
              <button
                type="button"
                disabled={dbUnavailable}
                onClick={() => setFaqModal({ faqId: `faq-${Date.now()}`, cat: faqCategories[0]?.[0] ?? 'booking', qBn: '', qEn: '', aBn: '', aEn: '' })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                {t({ bn: 'নতুন প্রশ্ন', en: 'Add FAQ' })}
              </button>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {filteredFaqs.map((f) => (
              <div key={f.faqId} className="p-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-xs text-emerald-700 font-medium">{f.cat} · {f.faqId}</div>
                  <div className="font-medium text-slate-900 mt-0.5">{locale === 'bn' ? f.qBn : f.qEn}</div>
                </div>
                {perms.faqsManage && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" disabled={dbUnavailable} onClick={() => setFaqModal(f)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-40" aria-label={`Edit ${f.faqId}`}>
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" disabled={dbUnavailable || !f.id} onClick={() => void deleteEntity('/api/admin/faqs', f.id, () => setFaqsList((prev) => prev.filter((x) => x.faqId !== f.faqId)))} className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-40" aria-label={`Delete ${f.faqId}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTIONS TAB */}
      {activeTab === 'sections' && (
        <form onSubmit={saveSections} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900">
            {t({ bn: 'হিরো শিরোনাম ও ফুটার CTA', en: 'Hero Copy & Footer CTA' })}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hero Headline (BN)</label>
              <input type="text" value={heroForm.h1.bn} onChange={(e) => setHeroForm((p) => ({ ...p, h1: { ...p.h1, bn: e.target.value } }))} disabled={!perms.settingsManage || dbUnavailable} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hero Headline (EN)</label>
              <input type="text" value={heroForm.h1.en} onChange={(e) => setHeroForm((p) => ({ ...p, h1: { ...p.h1, en: e.target.value } }))} disabled={!perms.settingsManage || dbUnavailable} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hero Subtitle (BN)</label>
              <textarea rows={3} value={heroForm.sub.bn} onChange={(e) => setHeroForm((p) => ({ ...p, sub: { ...p.sub, bn: e.target.value } }))} disabled={!perms.settingsManage || dbUnavailable} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hero Subtitle (EN)</label>
              <textarea rows={3} value={heroForm.sub.en} onChange={(e) => setHeroForm((p) => ({ ...p, sub: { ...p.sub, en: e.target.value } }))} disabled={!perms.settingsManage || dbUnavailable} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Footer CTA Banner (BN)</label>
              <input type="text" value={ctaForm.bn} onChange={(e) => setCtaForm((p) => ({ ...p, bn: e.target.value }))} disabled={!perms.settingsManage || dbUnavailable} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Footer CTA Banner (EN)</label>
              <input type="text" value={ctaForm.en} onChange={(e) => setCtaForm((p) => ({ ...p, en: e.target.value }))} disabled={!perms.settingsManage || dbUnavailable} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          {perms.settingsManage && (
            <div className="flex justify-end">
              <button type="submit" disabled={saving || dbUnavailable} className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50">
                {saving ? t({ bn: 'সংরক্ষণ হচ্ছে...', en: 'Saving...' }) : t({ bn: 'সংরক্ষণ করুন', en: 'Save Copy' })}
              </button>
            </div>
          )}
        </form>
      )}

      {/* STAY EDITOR MODAL */}
      {stayModal && (
        <Modal title={stayModal.id ? `Edit Stay (${stayModal.slug})` : 'New Stay'} onClose={() => setStayModal(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity('/api/admin/stays', { ...stayModal }, Boolean(stayModal.id), (id) => {
                if (stayModal.id) {
                  setStaysList((prev) => prev.map((x) => (x.id === stayModal.id ? stayModal : x)));
                } else {
                  setStaysList((prev) => [...prev, { ...stayModal, id }]);
                }
              });
              if (ok) setStayModal(null);
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Slug *" value={stayModal.slug} onChange={(v) => setStayModal({ ...stayModal, slug: v })} required />
              <Field label="Category *" value={stayModal.cat} onChange={(v) => setStayModal({ ...stayModal, cat: v })} required />
              <Field label="Title (BN) *" value={stayModal.badgeBn} onChange={(v) => setStayModal({ ...stayModal, badgeBn: v })} required />
              <Field label="Title (EN) *" value={stayModal.badgeEn} onChange={(v) => setStayModal({ ...stayModal, badgeEn: v })} required />
              <Field label="Tagline (BN)" value={stayModal.taglineBn} onChange={(v) => setStayModal({ ...stayModal, taglineBn: v })} />
              <Field label="Tagline (EN)" value={stayModal.taglineEn} onChange={(v) => setStayModal({ ...stayModal, taglineEn: v })} />
              <Field label="Price (BDT) *" type="number" value={String(stayModal.priceAmt)} onChange={(v) => setStayModal({ ...stayModal, priceAmt: Number(v) || 0 })} required />
              <Field label="Price Unit (EN) *" value={stayModal.priceUnitEn} onChange={(v) => setStayModal({ ...stayModal, priceUnitEn: v })} required />
              <Field label="Price Unit (BN) *" value={stayModal.priceUnitBn} onChange={(v) => setStayModal({ ...stayModal, priceUnitBn: v })} required />
              <Field label="Capacity (EN)" value={stayModal.capEn} onChange={(v) => setStayModal({ ...stayModal, capEn: v })} />
              <Field label="Capacity (BN)" value={stayModal.capBn} onChange={(v) => setStayModal({ ...stayModal, capBn: v })} />
              <Field label="Icon" value={stayModal.icon} onChange={(v) => setStayModal({ ...stayModal, icon: v })} />
            </div>
            <ModalFooter saving={saving} onCancel={() => setStayModal(null)} />
          </form>
        </Modal>
      )}

      {/* POSTER EDITOR MODAL */}
      {posterModal && (
        <Modal title={posterModal.id ? `Edit Poster (${posterModal.slug})` : 'New Poster'} onClose={() => setPosterModal(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity('/api/admin/posters', { ...posterModal }, Boolean(posterModal.id), (id) => {
                if (posterModal.id) {
                  setPostersList((prev) => prev.map((x) => (x.id === posterModal.id ? posterModal : x)));
                } else {
                  setPostersList((prev) => [...prev, { ...posterModal, id }]);
                }
              });
              if (ok) setPosterModal(null);
            }}
            className="space-y-3"
          >
            <Field label="Slug *" value={posterModal.slug} onChange={(v) => setPosterModal({ ...posterModal, slug: v })} required />
            <Field label="Title (BN) *" value={posterModal.bn} onChange={(v) => setPosterModal({ ...posterModal, bn: v })} required />
            <Field label="Title (EN) *" value={posterModal.en} onChange={(v) => setPosterModal({ ...posterModal, en: v })} required />
            <Field label="Hint (BN)" value={posterModal.hintBn} onChange={(v) => setPosterModal({ ...posterModal, hintBn: v })} />
            <Field label="Hint (EN)" value={posterModal.hintEn} onChange={(v) => setPosterModal({ ...posterModal, hintEn: v })} />
            <ModalFooter saving={saving} onCancel={() => setPosterModal(null)} />
          </form>
        </Modal>
      )}

      {/* EXPERIENCE EDITOR MODAL */}
      {expModal && (
        <Modal title={expModal.id ? 'Edit Experience' : 'New Experience'} onClose={() => setExpModal(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity('/api/admin/experiences', { ...expModal }, Boolean(expModal.id), (id) => {
                if (expModal.id) {
                  setExpList((prev) => prev.map((x) => (x.id === expModal.id ? expModal : x)));
                } else {
                  setExpList((prev) => [...prev, { ...expModal, id }]);
                }
              });
              if (ok) setExpModal(null);
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Photo Key *" value={expModal.photo} onChange={(v) => setExpModal({ ...expModal, photo: v })} required />
              <Field label="Icon *" value={expModal.icon} onChange={(v) => setExpModal({ ...expModal, icon: v })} required />
              <Field label="Title (BN) *" value={expModal.bnTitle} onChange={(v) => setExpModal({ ...expModal, bnTitle: v })} required />
              <Field label="Title (EN) *" value={expModal.enTitle} onChange={(v) => setExpModal({ ...expModal, enTitle: v })} required />
            </div>
            <Field label="Description (BN) *" value={expModal.bnText} onChange={(v) => setExpModal({ ...expModal, bnText: v })} required textarea />
            <Field label="Description (EN) *" value={expModal.enText} onChange={(v) => setExpModal({ ...expModal, enText: v })} required textarea />
            <ModalFooter saving={saving} onCancel={() => setExpModal(null)} />
          </form>
        </Modal>
      )}

      {/* MEAL EDITOR MODAL */}
      {mealModal && (
        <Modal title={mealModal.id ? 'Edit Meal' : 'New Meal'} onClose={() => setMealModal(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity('/api/admin/meals', { ...mealModal }, Boolean(mealModal.id), (id) => {
                if (mealModal.id) {
                  setMealsList((prev) => prev.map((x) => (x.id === mealModal.id ? mealModal : x)));
                } else {
                  setMealsList((prev) => [...prev, { ...mealModal, id }]);
                }
              });
              if (ok) setMealModal(null);
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Title (BN) *" value={mealModal.bnTitle} onChange={(v) => setMealModal({ ...mealModal, bnTitle: v })} required />
              <Field label="Title (EN) *" value={mealModal.enTitle} onChange={(v) => setMealModal({ ...mealModal, enTitle: v })} required />
              <Field label="Time (BN) *" value={mealModal.bnTime} onChange={(v) => setMealModal({ ...mealModal, bnTime: v })} required />
              <Field label="Time (EN) *" value={mealModal.enTime} onChange={(v) => setMealModal({ ...mealModal, enTime: v })} required />
            </div>
            <Field label="Menu (BN) *" value={mealModal.bnMenu} onChange={(v) => setMealModal({ ...mealModal, bnMenu: v })} required textarea />
            <Field label="Menu (EN) *" value={mealModal.enMenu} onChange={(v) => setMealModal({ ...mealModal, enMenu: v })} required textarea />
            <ModalFooter saving={saving} onCancel={() => setMealModal(null)} />
          </form>
        </Modal>
      )}

      {/* GALLERY EDITOR MODAL */}
      {galleryModal && (
        <Modal title={galleryModal.id ? 'Edit Gallery Item' : 'Add Gallery Item'} onClose={() => setGalleryModal(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity('/api/admin/gallery', { ...galleryModal }, Boolean(galleryModal.id), (id) => {
                if (galleryModal.id) {
                  setGalleryList((prev) => prev.map((x) => (x.id === galleryModal.id ? galleryModal : x)));
                } else {
                  setGalleryList((prev) => [...prev, { ...galleryModal, id }]);
                }
              });
              if (ok) setGalleryModal(null);
            }}
            className="space-y-3"
          >
            <Field label="Image Key *" value={galleryModal.key} onChange={(v) => setGalleryModal({ ...galleryModal, key: v })} required />
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category *</label>
              <select value={galleryModal.cat} onChange={(e) => setGalleryModal({ ...galleryModal, cat: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                {galleryCategories.map(([cat, lbl]) => (
                  <option key={cat} value={cat}>{lbl[locale]} ({cat})</option>
                ))}
              </select>
            </div>
            <Field label="Caption (BN)" value={galleryModal.captionBn} onChange={(v) => setGalleryModal({ ...galleryModal, captionBn: v })} />
            <Field label="Caption (EN)" value={galleryModal.captionEn} onChange={(v) => setGalleryModal({ ...galleryModal, captionEn: v })} />
            <Field label="Display Order" type="number" value={String(galleryModal.displayOrder)} onChange={(v) => setGalleryModal({ ...galleryModal, displayOrder: Number(v) || 0 })} />
            <ModalFooter saving={saving} onCancel={() => setGalleryModal(null)} />
          </form>
        </Modal>
      )}

      {/* FAQ EDITOR MODAL */}
      {faqModal && (
        <Modal title={faqModal.id ? 'Edit FAQ' : 'Add FAQ'} onClose={() => setFaqModal(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await saveEntity('/api/admin/faqs', { ...faqModal }, Boolean(faqModal.id), (id) => {
                if (faqModal.id) {
                  setFaqsList((prev) => prev.map((x) => (x.id === faqModal.id ? faqModal : x)));
                } else {
                  setFaqsList((prev) => [...prev, { ...faqModal, id }]);
                }
              });
              if (ok) setFaqModal(null);
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="FAQ ID *" value={faqModal.faqId} onChange={(v) => setFaqModal({ ...faqModal, faqId: v })} required />
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category *</label>
                <select value={faqModal.cat} onChange={(e) => setFaqModal({ ...faqModal, cat: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                  {faqCategories.map(([cat, lbl]) => (
                    <option key={cat} value={cat}>{lbl[locale]} ({cat})</option>
                  ))}
                </select>
              </div>
            </div>
            <Field label="Question (BN) *" value={faqModal.qBn} onChange={(v) => setFaqModal({ ...faqModal, qBn: v })} required />
            <Field label="Question (EN) *" value={faqModal.qEn} onChange={(v) => setFaqModal({ ...faqModal, qEn: v })} required />
            <Field label="Answer HTML/Text (BN) *" value={faqModal.aBn} onChange={(v) => setFaqModal({ ...faqModal, aBn: v })} required textarea />
            <Field label="Answer HTML/Text (EN) *" value={faqModal.aEn} onChange={(v) => setFaqModal({ ...faqModal, aEn: v })} required textarea />
            <ModalFooter saving={saving} onCancel={() => setFaqModal(null)} />
          </form>
        </Modal>
      )}

      {/* RESEED CONFIRMATION MODAL */}
      {reseedOpen && (
        <Modal title={t({ bn: 'ডেটাবেস রি-সিড নিশ্চিতকরণ', en: 'Confirm Content Re-seed' })} onClose={() => setReseedOpen(false)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600 mb-0">
              {t({
                bn: 'এটি স্টে, পোস্টার, খাবার, অভিজ্ঞতা, গ্যালারি এবং FAQ টেবিলগুলো ডিফল্ট সিড ডেটা থেকে রিসেট করবে। আপনার বুকিং, অ্যাডমিন ইউজার এবং টিম মেম্বার তথ্য সম্পূর্ণ নিরাপদ থাকবে।',
                en: 'This will reset stays, posters, meals, experiences, gallery, and FAQs from seed_data.json. Bookings, admin accounts, and team members are NOT affected.',
              })}
            </p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setReseedOpen(false)} className="px-4 py-2 text-sm rounded-lg border border-slate-200 text-slate-700">
                {t({ bn: 'বাতিল', en: 'Cancel' })}
              </button>
              <button type="button" disabled={reseeding} onClick={handleReseed} className="px-4 py-2 text-sm font-medium rounded-lg bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-50">
                {reseeding ? t({ bn: 'রি-সিড হচ্ছে...', en: 'Reseeding...' }) : t({ bn: 'হ্যাঁ, রি-সিড করুন', en: 'Yes, Re-seed' })}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-slate-200 p-6 space-y-4" role="dialog" aria-modal="true">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  textarea = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  textarea?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
      {textarea ? (
        <textarea rows={3} required={required} value={value} onChange={(e) => onChange(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
      ) : (
        <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
      )}
    </div>
  );
}

function ModalFooter({ saving, onCancel }: { saving: boolean; onCancel: () => void }) {
  return (
    <div className="flex justify-end gap-3 pt-2">
      <button type="button" onClick={onCancel} className="px-4 py-2 text-sm rounded-lg border border-slate-200 text-slate-700">
        Cancel
      </button>
      <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50">
        {saving ? 'Saving...' : 'Save'}
      </button>
    </div>
  );
}
