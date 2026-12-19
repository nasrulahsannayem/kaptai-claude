'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLang } from '@/lib/bilingual';

function getSafeCallbackUrl(raw: string | null): string {
  if (!raw) return '/admin';
  // Allow only relative /admin paths to prevent open redirects
  if (raw.startsWith('/admin') && !raw.startsWith('//')) return raw;
  return '/admin';
}

function getAuthErrorMessage(errorCode: string | null, locale: 'bn' | 'en'): string {
  if (!errorCode) return '';
  if (errorCode === 'AccessDenied') {
    return locale === 'bn'
      ? 'এই অ্যাকাউন্টটির অ্যাডমিন প্রবেশাধিকার নেই। অনুমোদিত অ্যাকাউন্ট দিয়ে চেষ্টা করুন।'
      : 'This account does not have admin access. Please sign in with an authorized account.';
  }
  if (errorCode === 'Configuration') {
    return locale === 'bn'
      ? 'গুগল সাইন-ইন কনফিগার করা হয়নি। সার্ভার এনভায়রনমেন্ট সেটিংস যাচাই করুন।'
      : 'Google sign-in is not configured yet. Please check server authentication settings.';
  }
  return locale === 'bn'
    ? 'সাইন-ইন সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
    : 'Sign in could not be completed. Please try again.';
}

export function AdminLoginClient({ oauthConfigured }: { oauthConfigured: boolean }) {
  const { lang } = useLang();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get('callbackUrl'));
  const errorParam = searchParams.get('error');

  const [isLoading, setIsLoading] = useState(false);
  const [clientError, setClientError] = useState('');

  const t = (obj: { bn: string; en: string }) => obj[lang];
  const displayError = clientError || getAuthErrorMessage(errorParam, lang);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setClientError('');
    try {
      await signIn('google', { callbackUrl });
    } catch {
      setClientError(
        t({
          bn: 'সাইন-ইন শুরু করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।',
          en: 'Could not start sign-in. Please try again.',
        })
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="text-center mb-8">
            <img
              src="/img/logo.png"
              alt=""
              width={64}
              height={64}
              className="w-16 h-16 mx-auto rounded-full object-cover mb-4"
            />
            <h1 className="font-display text-2xl font-medium text-gray-900">
              {t({ bn: 'কাপ্তাই ইকো ভ্যালি', en: 'Kaptai Eco Valley' })}
            </h1>
            <p className="text-sm text-gray-500 mt-1 mb-0">
              {t({ bn: 'অ্যাডমিন প্যানেল', en: 'Admin Panel' })}
            </p>
          </div>

          {!oauthConfigured && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-sm" role="status">
              {t({
                bn: 'গুগল OAuth ক্রেডেনশিয়াল (AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET) এখনো কনফিগার করা হয়নি। সেটআপ সম্পন্ন হলে সাইন-ইন সক্রিয় হবে।',
                en: 'Google OAuth credentials (AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET) are not configured yet. Sign-in will work once environment variables are set.',
              })}
            </div>
          )}

          {displayError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">
              {displayError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading || !oauthConfigured}
            className="w-full py-3 px-4 bg-[var(--ink)] text-white font-medium rounded-lg hover:bg-[var(--ink-2)] focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1H12v2.9h5.35c-.23 1.5-.92 2.77-1.97 3.62v3h3.18c1.86-1.71 2.94-4.24 2.94-7.24 0-.77-.07-1.52-.15-2.28z"
              />
              <path
                fill="currentColor"
                d="M12 22c2.7 0 4.96-.9 6.61-2.43l-3.18-3c-.9.6-2.05.96-3.43.96-2.63 0-4.86-1.78-5.65-4.17H3.07v3.08A9.99 9.99 0 0012 22z"
              />
              <path
                fill="currentColor"
                d="M6.35 13.36A5.99 5.99 0 016.03 12c0-.47.08-.93.32-1.36V7.56H3.07A9.99 9.99 0 002 12c0 1.61.39 3.13 1.07 4.44l3.28-3.08z"
              />
              <path
                fill="currentColor"
                d="M12 6.47c1.47 0 2.79.51 3.83 1.5l2.87-2.87C16.95 3.48 14.7 2.5 12 2.5A9.99 9.99 0 003.07 7.56l3.28 3.08c.79-2.39 3.02-4.17 5.65-4.17z"
              />
            </svg>
            <span>
              {isLoading
                ? t({ bn: 'রিডাইরেক্ট হচ্ছে...', en: 'Redirecting...' })
                : t({ bn: 'গুগল দিয়ে সাইন-ইন', en: 'Sign in with Google' })}
            </span>
          </button>

          <p className="mt-4 text-center text-xs text-gray-500">
            {t({
              bn: 'শুধুমাত্র অনুমোদিত অ্যাডমিন অ্যাকাউন্ট প্রবেশ করতে পারবে।',
              en: 'Access is restricted to authorized administrator accounts.',
            })}
          </p>

          <div className="mt-6 pt-5 border-t border-gray-100 text-center">
            <Link href="/" className="text-sm font-medium text-emerald-700 hover:underline">
              {t({ bn: 'হোম পেজে ফিরে যান', en: 'Back to resort site' })}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
