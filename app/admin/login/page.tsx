'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { bi, type Locale } from '@/lib/bilingual';

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/admin';
  const error = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const locale = (document.documentElement.lang as Locale) || 'en';
  const t = (obj: { bn: string; en: string }) => obj[locale];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const result = await signIn('google', {
        email,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        setErrorMessage(t({
          bn: 'সাইন-ইন ব্যর্থ হয়েছে। অনুগ্রহ করে অনুমোদিত ইমেইল দিয়ে চেষ্টা করুন।',
          en: 'Sign in failed. Please try with an authorized email address.',
        }));
      } else if (result?.ok) {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setErrorMessage(t({
        bn: 'একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।',
        en: 'An error occurred. Please try again.',
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <html lang={locale}>
      <head>
        <title>{t({ bn: 'অ্যাডমিন লগইন', en: 'Admin Login' })} | Kaptai Eco Valley</title>
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            {/* Logo */}
            <div className="text-center mb-8">
              <svg className="w-16 h-16 mx-auto text-emerald-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v12M4 8h12M4 12h12M4 16h12M4 20h12" />
              </svg>
              <h1 className="font-display text-2xl font-medium text-gray-900">Kaptai Eco Valley</h1>
              <p className="text-sm text-gray-500 mt-1">{t({ bn: 'অ্যাডমিন প্যানেল', en: 'Admin Panel' })}</p>
            </div>

            {/* Error messages */}
            {(error || errorMessage) && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {errorMessage || t({
                  bn: 'অনুমোদিত ইমেইল দিয়ে সাইন-ইন করুন।',
                  en: 'Please sign in with an authorized email.',
                })}
              </div>
            )}

            {/* Login form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  {t({ bn: 'ইমেইল ঠিকানা', en: 'Email address' })}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-shadow"
                  disabled={isLoading}
                />
                <p className="mt-1.5 text-xs text-gray-500">
                  {t({ bn: 'শুধুমাত্র অনুমোদিত অ্যাডমিন ইমেইল দিয়ে প্রবেশ করতে পারবেন।', en: 'Only authorized admin emails can access.' })}
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || !email}
                className="w-full py-2.5 px-4 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? t({ bn: 'সাইন-ইন হচ্ছে...', en: 'Signing in...' }) : t({ bn: 'গুগল দিয়ে সাইন-ইন', en: 'Sign in with Google' })}
              </button>
            </form>

            {/* Authorized emails hint */}
            <div className="mt-8 p-4 bg-gray-50 rounded-lg">
              <p className="text-xs font-medium text-gray-700 mb-2">
                {t({ bn: 'অনুমোদিত অ্যাডমিন ইমেইল:', en: 'Authorized admin emails:' })}
              </p>
              <ul className="text-xs text-gray-500 space-y-1 font-mono">
                <li>nasrulpust@gmail.com</li>
                <li>kaptaiecovalley@gmail.com</li>
                <li>mushfiqurrahman2929@gmail.com</li>
              </ul>
            </div>

            <p className="mt-6 text-center text-xs text-gray-400">
              {t({ bn: 'কাপ্তাই ইকো ভ্যালি · অ্যাডমিন প্যানেল', en: 'Kaptai Eco Valley · Admin Panel' })}
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}