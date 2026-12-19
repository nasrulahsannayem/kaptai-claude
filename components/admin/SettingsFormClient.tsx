'use client';

import { useState, type FormEvent } from 'react';
import type { Locale } from '@/lib/bilingual';
import type { SiteConfig } from '@/lib/db-content';

interface SettingsFormClientProps {
  initialSite: SiteConfig;
  canManage: boolean;
  locale: Locale;
}

export function SettingsFormClient({ initialSite, canManage, locale }: SettingsFormClientProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: 'idle' | 'ok' | 'err'; msg: string }>({
    kind: 'idle',
    msg: '',
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    setStatus({ kind: 'idle', msg: '' });

    const formData = new FormData(e.currentTarget);
    const value: Record<string, string> = {};
    for (const [k, v] of formData.entries()) {
      value[k] = String(v).trim();
    }

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'site', value }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus({
          kind: 'ok',
          msg: t({ bn: 'সেটিংস সফলভাবে সংরক্ষিত হয়েছে।', en: 'Settings saved successfully.' }),
        });
      } else if (data.code === 'DB_UNAVAILABLE') {
        setStatus({
          kind: 'err',
          msg: t({
            bn: 'ডাটাবেস সংযুক্ত নয়। পরিবর্তন সংরক্ষণ করতে MySQL সংযোগ চালু করুন।',
            en: 'Database is not connected. Configure MySQL to save settings.',
          }),
        });
      } else {
        setStatus({
          kind: 'err',
          msg: data.error || t({ bn: 'সেটিংস সংরক্ষণ ব্যর্থ হয়েছে।', en: 'Failed to save settings.' }),
        });
      }
    } catch {
      setStatus({
        kind: 'err',
        msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Could not reach server.' }),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {!canManage && (
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-sm" role="status">
          {t({
            bn: 'আপনার শুধু দেখার অনুমতি আছে (View only)। পরিবর্তন করতে অ্যাডমিনের অনুমতি প্রয়োজন।',
            en: 'You have view-only access to settings.',
          })}
        </div>
      )}

      {status.kind !== 'idle' && (
        <div
          className={`p-3.5 rounded-lg border text-sm ${
            status.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
          role={status.kind === 'err' ? 'alert' : 'status'}
        >
          {status.msg}
        </div>
      )}

      <fieldset disabled={!canManage} className="border border-slate-200 rounded-lg p-5 sm:p-6 disabled:opacity-75">
        <legend className="text-base font-medium text-slate-900 px-2">
          {t({ bn: 'সাইটের তথ্য', en: 'Site Information' })}
        </legend>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="name_bn" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'সাইটের নাম (বাংলা)', en: 'Site Name (Bangla)' })}
            </label>
            <input id="name_bn" name="name_bn" type="text" defaultValue={initialSite.name_bn} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="name_en" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'সাইটের নাম (ইংরেজি)', en: 'Site Name (English)' })}
            </label>
            <input id="name_en" name="name_en" type="text" defaultValue={initialSite.name_en} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="domain" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'ডোমেইন URL', en: 'Domain URL' })}
            </label>
            <input id="domain" name="domain" type="url" defaultValue={initialSite.domain} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="location_bn" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'অবস্থান (বাংলা)', en: 'Location (Bangla)' })}
            </label>
            <input id="location_bn" name="location_bn" type="text" defaultValue={initialSite.location_bn} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="location_en" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'অবস্থান (ইংরেজি)', en: 'Location (English)' })}
            </label>
            <input id="location_en" name="location_en" type="text" defaultValue={initialSite.location_en} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="phone_display" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'ফোন (প্রদর্শন)', en: 'Phone (Display)' })}
            </label>
            <input id="phone_display" name="phone_display" type="text" defaultValue={initialSite.phone_display} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="phone_intl" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'ফোন (আন্তর্জাতিক)', en: 'Phone (International)' })}
            </label>
            <input id="phone_intl" name="phone_intl" type="text" defaultValue={initialSite.phone_intl} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
        </div>
      </fieldset>

      <fieldset disabled={!canManage} className="border border-slate-200 rounded-lg p-5 sm:p-6 disabled:opacity-75">
        <legend className="text-base font-medium text-slate-900 px-2">
          {t({ bn: 'যোগাযোগ ও সোশ্যাল লিংক', en: 'Contact & Social Links' })}
        </legend>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="whatsapp" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'হোয়াটসঅ্যাপ নম্বর', en: 'WhatsApp Number' })}
            </label>
            <input id="whatsapp" name="whatsapp" type="text" defaultValue={initialSite.whatsapp} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'ইমেইল ঠিকানা', en: 'Email Address' })}
            </label>
            <input id="email" name="email" type="email" defaultValue={initialSite.email} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="facebook" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'ফেসবুক URL', en: 'Facebook URL' })}
            </label>
            <input id="facebook" name="facebook" type="url" defaultValue={initialSite.facebook} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="youtubeChannel" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'ইউটিউব চ্যানেল URL', en: 'YouTube Channel URL' })}
            </label>
            <input id="youtubeChannel" name="youtubeChannel" type="url" defaultValue={initialSite.youtubeChannel} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="bookingForm" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'গুগল ফর্ম URL', en: 'External Booking Form URL' })}
            </label>
            <input id="bookingForm" name="bookingForm" type="url" defaultValue={initialSite.bookingForm} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="mapsUrl" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'গুগল ম্যাপ URL', en: 'Google Maps URL' })}
            </label>
            <input id="mapsUrl" name="mapsUrl" type="url" defaultValue={initialSite.mapsUrl} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
        </div>
      </fieldset>

      <fieldset disabled={!canManage} className="border border-slate-200 rounded-lg p-5 sm:p-6 disabled:opacity-75">
        <legend className="text-base font-medium text-slate-900 px-2">
          {t({ bn: 'ঠিকানা ও ডিফল্ট হোয়াটসঅ্যাপ মেসেজ', en: 'Address & WhatsApp Greeting' })}
        </legend>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="address_bn" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'ঠিকানা (বাংলা)', en: 'Address (Bangla)' })}
            </label>
            <textarea id="address_bn" name="address_bn" rows={2} defaultValue={initialSite.address_bn} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="address_en" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'ঠিকানা (ইংরেজি)', en: 'Address (English)' })}
            </label>
            <textarea id="address_en" name="address_en" rows={2} defaultValue={initialSite.address_en} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="wa_default_bn" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'ডিফল্ট হোয়াটসঅ্যাপ বার্তা (বাংলা)', en: 'Default WhatsApp Greeting (Bangla)' })}
            </label>
            <textarea id="wa_default_bn" name="wa_default_bn" rows={2} defaultValue={initialSite.wa_default_bn} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label htmlFor="wa_default_en" className="block text-sm font-medium text-slate-700 mb-1">
              {t({ bn: 'ডিফল্ট হোয়াটসঅ্যাপ বার্তা (ইংরেজি)', en: 'Default WhatsApp Greeting (English)' })}
            </label>
            <textarea id="wa_default_en" name="wa_default_en" rows={2} defaultValue={initialSite.wa_default_en} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
          </div>
        </div>
      </fieldset>

      {canManage && (
        <div className="flex justify-end pt-4 border-t border-slate-200">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-medium rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 transition-colors"
          >
            {saving ? t({ bn: 'সংরক্ষণ হচ্ছে...', en: 'Saving...' }) : t({ bn: 'সেটিংস সংরক্ষণ', en: 'Save Settings' })}
          </button>
        </div>
      )}
    </form>
  );
}
