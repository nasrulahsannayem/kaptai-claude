'use client';

import { useState, useMemo, FormEvent } from 'react';
import { type Locale, useLang } from '@/lib/bilingual';
import { TYPES as TYPES_SEED, SITE as SITE_SEED, type StayType } from '@/lib/content';
import type { SiteConfig } from '@/lib/db-content';
import {
  calculateBookingEstimate,
  buildWhatsAppBookingUrl,
  formatTaka,
  nextDayIso,
} from '@/lib/booking-estimate';

interface BookingFormProps {
  locale: Locale;
  defaultStaySlug?: string;
  stays?: Record<string, StayType>;
  site?: SiteConfig;
}

export function BookingForm({
  locale: initialLocale,
  defaultStaySlug = 'tree',
  stays = TYPES_SEED,
  site = SITE_SEED,
}: BookingFormProps) {
  const { lang } = useLang();
  const locale = lang || initialLocale;
  const t = (obj: { bn: string; en: string }) => obj[locale];

  const today = new Date().toISOString().split('T')[0];
  const initialStaySlug = defaultStaySlug in stays ? defaultStaySlug : Object.keys(stays)[0] || 'tree';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    staySlug: initialStaySlug,
    checkIn: '',
    checkOut: '',
    guests: 2,
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error' | 'unavailable'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const estimate = useMemo(
    () =>
      calculateBookingEstimate({
        staySlug: formData.staySlug,
        guests: formData.guests,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        stayTypes: stays,
      }),
    [formData.staySlug, formData.guests, formData.checkIn, formData.checkOut, stays]
  );

  const checkOutMin = formData.checkIn ? nextDayIso(formData.checkIn) : nextDayIso(today);

  const whatsappUrl = useMemo(
    () =>
      buildWhatsAppBookingUrl({
        locale,
        staySlug: formData.staySlug,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        guests: formData.guests,
        name: formData.name,
        estimate,
        whatsapp: site.whatsapp,
        stayTypes: stays,
      }),
    [locale, formData.staySlug, formData.checkIn, formData.checkOut, formData.guests, formData.name, estimate, site.whatsapp, stays]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name === 'guests') {
        return { ...prev, guests: parseInt(value, 10) || 1 };
      }
      if (name === 'checkIn') {
        const nextMin = value ? nextDayIso(value) : '';
        const shouldClearCheckOut = Boolean(prev.checkOut && nextMin && prev.checkOut < nextMin);
        return { ...prev, checkIn: value, checkOut: shouldClearCheckOut ? '' : prev.checkOut };
      }
      return { ...prev, [name]: value };
    });
    if (status === 'error' || status === 'unavailable') {
      setStatus('idle');
      setErrorMessage('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Client-side validation before hitting the API
    if (formData.name.trim().length < 2) {
      setStatus('error');
      setErrorMessage(t({ bn: 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।', en: 'Please enter your full name.' }));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setStatus('error');
      setErrorMessage(t({ bn: 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা লিখুন।', en: 'Please enter a valid email address.' }));
      return;
    }
    if (formData.phone.replace(/\D/g, '').length < 10) {
      setStatus('error');
      setErrorMessage(t({ bn: 'অনুগ্রহ করে সঠিক ফোন নম্বর লিখুন।', en: 'Please enter a valid phone number.' }));
      return;
    }
    if (!formData.checkIn || !formData.checkOut) {
      setStatus('error');
      setErrorMessage(t({ bn: 'চেক-ইন এবং চেক-আউট তারিখ নির্বাচন করুন।', en: 'Please select both check-in and check-out dates.' }));
      return;
    }
    if (!estimate.isValidDates && estimate.dateError) {
      setStatus('error');
      setErrorMessage(t(estimate.dateError));
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        setStatus('success');
        setFormData({
          name: '',
          email: '',
          phone: '',
          staySlug: initialStaySlug,
          checkIn: '',
          checkOut: '',
          guests: 2,
        });
      } else if (response.status === 503 || data.code === 'DB_UNAVAILABLE') {
        setStatus('unavailable');
        setErrorMessage(
          t({
            bn: 'অনলাইন বুকিং ডেটাবেস এই মুহূর্তে সংযুক্ত নয়। আপনার তথ্যসহ সরাসরি হোয়াটসঅ্যাপে পাঠিয়ে বুকিং নিশ্চিত করুন।',
            en: 'Online booking storage is currently unavailable. Send your details directly on WhatsApp to confirm right away.',
          })
        );
      } else {
        setStatus('error');
        setErrorMessage(
          data.message ||
            data.error ||
            t({ bn: 'বুকিং জমা দিতে সমস্যা হয়েছে।', en: 'Failed to submit booking.' })
        );
      }
    } catch {
      setStatus('unavailable');
      setErrorMessage(
        t({
          bn: 'সার্ভারের সাথে সংযোগ করা যায়নি। আপনার তথ্যসহ সরাসরি হোয়াটসঅ্যাপে যোগাযোগ করুন।',
          en: 'Could not reach the server. Please send your booking details directly on WhatsApp.',
        })
      );
    }
  };

  const stayEntries = Object.entries(stays);

  return (
    <form
      onSubmit={handleSubmit}
      className="booking-form mt-6 bg-white text-[var(--text)] rounded-[26px] p-6 sm:p-7 shadow-[var(--shadow-lg)] space-y-5"
      noValidate
    >
      <div>
        <h3 className="font-display text-xl text-[var(--ink)]">
          {t({ bn: 'বুকিং রিকোয়েস্ট ফর্ম', en: 'Request a Booking' })}
        </h3>
        <p className="text-sm text-[var(--muted)] mt-1 mb-0">
          {t({
            bn: 'তারিখ ও অতিথির সংখ্যা নির্বাচন করে আনুমানিক খরচ দেখুন।',
            en: 'Select your stay, dates, and guests for an instant estimate.',
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="booking-name" className="block text-sm font-medium text-gray-700 mb-1">
            {t({ bn: 'আপনার নাম *', en: 'Your name *' })}
          </label>
          <input
            id="booking-name"
            name="name"
            type="text"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder={t({ bn: 'আপনার পূর্ণ নাম', en: 'Your full name' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
            disabled={status === 'submitting'}
          />
        </div>

        <div>
          <label htmlFor="booking-email" className="block text-sm font-medium text-gray-700 mb-1">
            {t({ bn: 'ইমেইল *', en: 'Email *' })}
          </label>
          <input
            id="booking-email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="email@example.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
            disabled={status === 'submitting'}
          />
        </div>

        <div>
          <label htmlFor="booking-phone" className="block text-sm font-medium text-gray-700 mb-1">
            {t({ bn: 'ফোন নম্বর *', en: 'Phone number *' })}
          </label>
          <input
            id="booking-phone"
            name="phone"
            type="tel"
            required
            value={formData.phone}
            onChange={handleChange}
            placeholder={t({ bn: '০১XXXXXXXXX', en: '01XXXXXXXXX' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
            disabled={status === 'submitting'}
          />
        </div>

        <div>
          <label htmlFor="booking-staySlug" className="block text-sm font-medium text-gray-700 mb-1">
            {t({ bn: 'থাকার ধরন *', en: 'Stay type *' })}
          </label>
          <select
            id="booking-staySlug"
            name="staySlug"
            required
            value={formData.staySlug}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
            disabled={status === 'submitting'}
          >
            {stayEntries.map(([slug, stay]) => (
              <option key={slug} value={slug}>
                {t(stay.badge)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="booking-guests" className="block text-sm font-medium text-gray-700 mb-1">
            {t({ bn: 'অতিথি সংখ্যা *', en: 'Number of guests *' })}
          </label>
          <select
            id="booking-guests"
            name="guests"
            required
            value={formData.guests}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
            disabled={status === 'submitting'}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
              <option key={n} value={n}>
                {locale === 'bn'
                  ? `${n} জন`
                  : `${n} ${n === 1 ? 'guest' : 'guests'}`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="booking-checkIn" className="block text-sm font-medium text-gray-700 mb-1">
            {t({ bn: 'চেক-ইন *', en: 'Check-in *' })}
          </label>
          <input
            id="booking-checkIn"
            name="checkIn"
            type="date"
            required
            min={today}
            value={formData.checkIn}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
            disabled={status === 'submitting'}
          />
        </div>

        <div>
          <label htmlFor="booking-checkOut" className="block text-sm font-medium text-gray-700 mb-1">
            {t({ bn: 'চেক-আউট *', en: 'Check-out *' })}
          </label>
          <input
            id="booking-checkOut"
            name="checkOut"
            type="date"
            required
            min={checkOutMin}
            value={formData.checkOut}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
            disabled={status === 'submitting'}
          />
        </div>
      </div>

      {/* Live Price Estimate */}
      <div
        className="rounded-xl bg-[var(--mist)] border border-emerald-900/10 p-4 space-y-2"
        aria-live="polite"
        data-testid="booking-estimate"
      >
        <div className="flex items-center justify-between text-sm text-[var(--muted)]">
          <span>{t({ bn: 'আনুমানিক প্যাকেজ হিসাব', en: 'Estimated Package Summary' })}</span>
          <span className="font-semibold text-[var(--ink)]">
            {t(estimate.stayName)} ·{' '}
            {locale === 'bn'
              ? `${estimate.nights} রাত`
              : `${estimate.nights} ${estimate.nights === 1 ? 'night' : 'nights'}`}
          </span>
        </div>

        {estimate.isValidDates ? (
          <>
            <div className="flex items-baseline justify-between gap-4 pt-1 border-t border-black/10">
              <span className="text-sm font-medium text-[var(--ink)]">
                {t({ bn: 'আনুমানিক মোট বিল', en: 'Estimated total' })}
              </span>
              <span className="font-display text-2xl font-medium text-[var(--ink)]">
                {formatTaka(estimate.total, locale)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[var(--muted)]">
              <span>
                {t({ bn: 'বুকিং নিশ্চিত করতে ৫০% অ্যাডভান্স', en: '50% advance to confirm' })}
              </span>
              <span className="font-semibold text-emerald-800">
                {formatTaka(estimate.advance, locale)}
              </span>
            </div>
            {estimate.minGuestsApplied && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5 mb-0">
                {t({
                  bn: 'জুমঘরে সর্বনিম্ন ৫ জনের প্যাকেজ প্রযোজ্য (৫ জনের হিসাব দেখানো হয়েছে)।',
                  en: 'Jumghor requires a minimum of 5 guests (showing 5-guest rate).',
                })}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-red-700 mb-0">
            {estimate.dateError ? t(estimate.dateError) : ''}
          </p>
        )}
      </div>

      {/* Status messages */}
      {status === 'error' && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">
          {errorMessage}
        </div>
      )}

      {status === 'unavailable' && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-sm space-y-3" role="alert">
          <p className="mb-0">{errorMessage}</p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-wa btn-sm"
          >
            {t({ bn: 'এই তথ্যসহ হোয়াটসঅ্যাপে পাঠান', en: 'Send this booking on WhatsApp' })}
          </a>
        </div>
      )}

      {status === 'success' && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-sm" role="status">
          <p className="font-medium mb-1">{t({ bn: 'বুকিং রিকোয়েস্ট জমা দেওয়া হয়েছে!', en: 'Booking request submitted!' })}</p>
          <p className="mb-0">{t({ bn: 'আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।', en: 'We will contact you shortly.' })}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="w-full py-3 px-6 bg-[var(--ink)] text-white font-semibold rounded-full hover:bg-[var(--ink-2)] focus:outline-none focus:ring-2 focus:ring-[var(--sun)] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
      >
        {status === 'submitting' ? (
          <>
            <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            {t({ bn: 'জমা দেওয়া হচ্ছে...', en: 'Submitting...' })}
          </>
        ) : (
          t({ bn: 'বুকিং রিকোয়েস্ট পাঠান', en: 'Send booking request' })
        )}
      </button>

      {/* WhatsApp alternative */}
      <p className="text-center text-sm text-gray-500 mb-0">
        {t({ bn: 'অথবা ', en: 'Or ' })}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-700 hover:underline font-medium"
        >
          {t({ bn: 'হোয়াটসঅ্যাপে বুক করুন', en: 'Book on WhatsApp' })}
        </a>
      </p>
    </form>
  );
}