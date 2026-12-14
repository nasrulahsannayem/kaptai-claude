'use client';

import { useState, FormEvent } from 'react';
import { bi, type Locale } from '@/lib/bilingual';
import { SITE } from '@/lib/content';

interface BookingFormProps {
  locale: Locale;
  defaultStaySlug?: string;
}

export function BookingForm({ locale, defaultStaySlug = 'tree' }: BookingFormProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    staySlug: defaultStaySlug,
    checkIn: '',
    checkOut: '',
    guests: 2,
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'guests' ? parseInt(value) : value,
    }));
    if (status === 'error') setStatus('idle');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setStatus('success');
        setFormData({
          name: '',
          email: '',
          phone: '',
          staySlug: defaultStaySlug,
          checkIn: '',
          checkOut: '',
          guests: 2,
        });
      } else {
        setStatus('error');
        setErrorMessage(data.message || data.error || t({ bn: 'বুকিং জমা দিতে সমস্যা হয়েছে', en: 'Failed to submit booking' }));
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(t({ bn: 'নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।', en: 'Network error. Please try again.' }));
    }
  };

  // Set minimum dates to today
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit} className="booking-form space-y-6" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            <span className="bn" lang="bn">আপনার নাম *</span>
            <span className="en" lang="en">Your name *</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder={t({ bn: 'আপনার পূর্ণ নাম', en: 'Your full name' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            disabled={status === 'submitting'}
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            <span className="bn" lang="bn">ইমেইল *</span>
            <span className="en" lang="en">Email *</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="email@example.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            disabled={status === 'submitting'}
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            <span className="bn" lang="bn">ফোন নম্বর *</span>
            <span className="en" lang="en">Phone number *</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            value={formData.phone}
            onChange={handleChange}
            placeholder={t({ bn: '০১XXXXXXXXX', en: '01XXXXXXXXX' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            disabled={status === 'submitting'}
          />
        </div>

        <div>
          <label htmlFor="staySlug" className="block text-sm font-medium text-gray-700 mb-1">
            <span className="bn" lang="bn">থাকার ধরন *</span>
            <span className="en" lang="en">Stay type *</span>
          </label>
          <select
            id="staySlug"
            name="staySlug"
            required
            value={formData.staySlug}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            disabled={status === 'submitting'}
          >
            <option value="tree"><span className="bn" lang="bn">ট্রি হাউজ</span><span className="en" lang="en">Tree House</span></option>
            <option value="cottage"><span className="bn" lang="bn">এক্সক্লুসিভ কটেজ</span><span className="en" lang="en">Exclusive Cottage</span></option>
            <option value="twin"><span className="bn" lang="bn">টুইন কটেজ</span><span className="en" lang="en">Twin Cottage</span></option>
            <option value="premium"><span className="bn" lang="bn">প্রিমিয়াম কটেজ</span><span className="en" lang="en">Premium Cottage</span></option>
            <option value="jumghor"><span className="bn" lang="bn">জুমঘর</span><span className="en" lang="en">Jumghor</span></option>
            <option value="tent"><span className="bn" lang="bn">টেন্ট / ক্যাম্পিং</span><span className="en" lang="en">Tent / Camping</span></option>
          </select>
        </div>

        <div>
          <label htmlFor="checkIn" className="block text-sm font-medium text-gray-700 mb-1">
            <span className="bn" lang="bn">চেক-ইন *</span>
            <span className="en" lang="en">Check-in *</span>
          </label>
          <input
            id="checkIn"
            name="checkIn"
            type="date"
            required
            min={today}
            value={formData.checkIn}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            disabled={status === 'submitting'}
          />
        </div>

        <div>
          <label htmlFor="checkOut" className="block text-sm font-medium text-gray-700 mb-1">
            <span className="bn" lang="bn">চেক-আউট *</span>
            <span className="en" lang="en">Check-out *</span>
          </label>
          <input
            id="checkOut"
            name="checkOut"
            type="date"
            required
            min={tomorrow}
            value={formData.checkOut}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            disabled={status === 'submitting'}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="guests" className="block text-sm font-medium text-gray-700 mb-1">
            <span className="bn" lang="bn">অতিথি সংখ্যা *</span>
            <span className="en" lang="en">Number of guests *</span>
          </label>
          <select
            id="guests"
            name="guests"
            required
            value={formData.guests}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            disabled={status === 'submitting'}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
              <option key={n} value={n}>{n} {t({ bn: 'জন', en: n === 1 ? 'guest' : 'guests' })}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Status messages */}
      {status === 'error' && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700" role="alert">
          {errorMessage}
        </div>
      )}

      {status === 'success' && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700" role="status">
          <p className="font-medium">{t({ bn: 'বুকিং রিকোয়েস্ট জমা দেওয়া হয়েছে!', en: 'Booking request submitted!' })}</p>
          <p className="text-sm mt-1">{t({ bn: 'আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।', en: 'We will contact you shortly.' })}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="w-full py-3 px-6 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {status === 'submitting' ? (
          <>
            <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span className="bn" lang="bn">জমা দেওয়া হচ্ছে...</span>
            <span className="en" lang="en">Submitting...</span>
          </>
        ) : (
          <>
            <span className="bn" lang="bn">বুকিং রিকোয়েস্ট পাঠান</span>
            <span className="en" lang="en">Send booking request</span>
          </>
        )}
      </button>

      {/* WhatsApp alternative */}
      <p className="text-center text-sm text-gray-500">
        <span className="bn" lang="bn">অথবা </span>
        <span className="en" lang="en">Or </span>
        <a
          href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t(SITE.wa_default_bn))}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-600 hover:underline font-medium"
        >
          <span className="bn" lang="bn">হোয়াটসঅ্যাপে বুক করুন</span>
          <span className="en" lang="en">Book on WhatsApp</span>
        </a>
      </p>
    </form>
  );
}