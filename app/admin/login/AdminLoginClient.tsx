'use client';

import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLang } from '@/lib/bilingual';

function getSafeCallbackUrl(raw: string | null): string {
  if (!raw) return '/admin';
  if (raw.startsWith('/admin') && !raw.startsWith('//') && !raw.startsWith('/admin/login')) {
    return raw;
  }
  return '/admin';
}

function getNoticeMessage(notice: string | null, locale: 'bn' | 'en'): string {
  if (notice === 'reauth') {
    return locale === 'bn'
      ? 'আপনার অ্যাকাউন্টের তথ্য আপডেট হয়েছে। অনুগ্রহ করে নতুন তথ্য দিয়ে আবার সাইন-ইন করুন।'
      : 'Your account credentials were updated. Please sign in again with your new details.';
  }
  if (notice === 'signed_out') {
    return locale === 'bn' ? 'আপনি সফলভাবে সাইন-আউট হয়েছেন।' : 'You have been signed out.';
  }
  return '';
}

export function AdminLoginClient({ dbConfigured }: { dbConfigured: boolean }) {
  const { lang, setLang } = useLang();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get('callbackUrl'));
  const noticeMsg = getNoticeMessage(searchParams.get('notice'), lang);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const t = (obj: { bn: string; en: string }) => obj[lang];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg(
        t({
          bn: 'ইমেইল এবং পাসওয়ার্ড উভয়ই লিখুন।',
          en: 'Please enter both email and password.',
        })
      );
      return;
    }

    setIsLoading(true);
    try {
      const result = await signIn('credentials', {
        email: cleanEmail,
        password,
        redirect: false,
      });

      if (!result || result.error) {
        if (result?.code === 'db_unavailable') {
          setErrorMsg(
            t({
              bn: 'ডাটাবেস এখন সংযুক্ত নয়। MySQL (DATABASE_URL) চালু করে আবার চেষ্টা করুন।',
              en: 'Database is currently unavailable. Please configure MySQL (DATABASE_URL) and try again.',
            })
          );
        } else if (result?.code === 'rate_limited') {
          setErrorMsg(
            t({
              bn: 'অনেকবার ভুল চেষ্টা হয়েছে। কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।',
              en: 'Too many failed attempts. Please wait a few minutes and try again.',
            })
          );
        } else {
          setErrorMsg(
            t({
              bn: 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়, অথবা অ্যাকাউন্টটি নিষ্ক্রিয়।',
              en: 'Invalid email or password, or your account is inactive.',
            })
          );
        }
        setIsLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setErrorMsg(
        t({
          bn: 'লগইন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।',
          en: 'Could not complete sign-in. Please try again.',
        })
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8">
        <div className="flex justify-end mb-4">
          <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                lang === 'bn' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        <div className="text-center mb-7">
          <img
            src="/img/logo.png"
            alt="Kaptai Eco Valley"
            width={56}
            height={56}
            referrerPolicy="no-referrer"
            className="w-14 h-14 mx-auto rounded-full object-cover mb-3"
          />
          <h1 className="font-display text-2xl font-medium text-slate-900 tracking-tight">
            {t({ bn: 'কাপ্তাই ইকো ভ্যালি', en: 'Kaptai Eco Valley' })}
          </h1>
          <p className="text-sm text-slate-500 mt-1 mb-0">
            {t({ bn: 'অ্যাডমিন প্যানেল সাইন-ইন', en: 'Admin Panel Sign In' })}
          </p>
        </div>

        {!dbConfigured && (
          <div
            className="mb-5 p-3.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs leading-relaxed"
            role="status"
          >
            {t({
              bn: 'MySQL ডাটাবেস এখনো সংযুক্ত নয়। লগইন সক্রিয় করতে DATABASE_URL, SUPER_ADMIN_EMAIL এবং SUPER_ADMIN_PASSWORD সেট করে সিড স্ক্রিপ্ট চালান।',
              en: 'MySQL database is not connected yet. Set DATABASE_URL, SUPER_ADMIN_EMAIL, and SUPER_ADMIN_PASSWORD and run the seed script to enable sign-in.',
            })}
          </div>
        )}

        {noticeMsg && !errorMsg && (
          <div
            className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 text-sm"
            role="status"
          >
            {noticeMsg}
          </div>
        )}

        {errorMsg && (
          <div
            className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
            role="alert"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700 mb-1.5">
              {t({ bn: 'ইমেইল ঠিকানা', en: 'Email address' })}
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@kaptaiecovalley.com"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700 mb-1.5">
              {t({ bn: 'পাসওয়ার্ড', en: 'Password' })}
            </label>
            <div className="relative">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t({ bn: 'আপনার পাসওয়ার্ড লিখুন', en: 'Enter your password' })}
                className="w-full px-3.5 py-2.5 pr-16 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-800 px-2 py-1 rounded"
                aria-label={
                  showPassword
                    ? t({ bn: 'পাসওয়ার্ড লুকান', en: 'Hide password' })
                    : t({ bn: 'পাসওয়ার্ড দেখুন', en: 'Show password' })
                }
              >
                {showPassword ? t({ bn: 'লুকান', en: 'Hide' }) : t({ bn: 'দেখুন', en: 'Show' })}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !dbConfigured}
            className="w-full py-2.5 px-4 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading
              ? t({ bn: 'সাইন-ইন হচ্ছে...', en: 'Signing in...' })
              : t({ bn: 'সাইন-ইন করুন', en: 'Sign in' })}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500 leading-relaxed text-balance">
          {t({
            bn: 'পাসওয়ার্ড ভুলে গেলে সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।',
            en: 'Forgot your password? Ask a Super Admin to reset it.',
          })}
        </p>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <Link href="/" className="text-sm font-medium text-emerald-700 hover:underline">
            {t({ bn: 'পাবলিক সাইটে ফিরে যান', en: 'Back to resort site' })}
          </Link>
        </div>
      </div>
    </div>
  );
}
