'use client';

import Link from 'next/link';
import type { Locale } from '@/lib/bilingual';

export function AdminAccessDenied({ locale }: { locale: Locale }) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <div className="max-w-lg mx-auto py-16 px-6 text-center bg-white border border-slate-200 rounded-xl">
      <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
      </div>
      <h1 className="text-xl font-semibold text-slate-900">
        {t({ bn: 'এই পাতায় প্রবেশের অনুমতি নেই', en: 'Access Denied' })}
      </h1>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
        {t({
          bn: 'আপনার বর্তমান রোল বা মডিউল পারমিশনে এই অংশটি দেখার অনুমতি দেওয়া হয়নি। প্রয়োজনে সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।',
          en: 'Your current role or module permissions do not allow access to this section. Contact a Super Admin if you need access.',
        })}
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link
          href="/admin"
          className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
        >
          {t({ bn: 'ড্যাশবোর্ডে ফিরুন', en: 'Back to Dashboard' })}
        </Link>
        <Link
          href="/admin/account"
          className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
        >
          {t({ bn: 'আমার অ্যাকাউন্ট', en: 'My Account' })}
        </Link>
      </div>
    </div>
  );
}
