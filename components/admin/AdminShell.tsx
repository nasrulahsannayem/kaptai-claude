'use client';

import { useState, useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import type { Locale } from '@/lib/bilingual';

const ADMIN_NAV = [
  { href: '/admin', label: { bn: 'ড্যাশবোর্ড', en: 'Dashboard' }, icon: 'layout-dashboard' },
  { href: '/admin/bookings', label: { bn: 'বুকিং', en: 'Bookings' }, icon: 'calendar' },
  { href: '/admin/content', label: { bn: 'কন্টেন্ট', en: 'Content' }, icon: 'file-text' },
  { href: '/admin/team', label: { bn: 'টিম', en: 'Team' }, icon: 'users' },
  { href: '/admin/settings', label: { bn: 'সেটিংস', en: 'Settings' }, icon: 'settings' },
] as const;

interface AdminShellProps {
  children: ReactNode;
  userEmail: string;
  locale: Locale;
  dbConfigured: boolean;
}

function NavIcon({ name }: { name: string }) {
  return (
    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      {name === 'layout-dashboard' && (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      )}
      {name === 'settings' && (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      )}
      {name === 'users' && (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      )}
      {name === 'file-text' && (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      )}
      {name === 'calendar' && (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      )}
    </svg>
  );
}

export function AdminShell({ children, userEmail, locale, dbConfigured }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = (obj: { bn: string; en: string }) => obj[locale];

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-3 p-6 border-b border-gray-200">
        <Link href="/admin" className="flex items-center gap-3 no-underline">
          <img
            src="/img/logo.png"
            alt=""
            width={36}
            height={36}
            className="rounded-full object-cover flex-shrink-0"
          />
          <div>
            <div className="font-display font-medium text-lg text-gray-900 leading-tight">
              Kaptai Eco Valley
            </div>
            <p className="text-xs text-gray-500 font-medium tracking-wider uppercase mb-0">
              {t({ bn: 'অ্যাডমিন প্যানেল', en: 'Admin Panel' })}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
          aria-label={t({ bn: 'মেনু বন্ধ করুন', en: 'Close menu' })}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label={t({ bn: 'অ্যাডমিন নেভিগেশন', en: 'Admin navigation' })}>
        {ADMIN_NAV.map((item) => {
          const isActive = item.href === '/admin'
            ? pathname === '/admin'
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors no-underline ${
                isActive
                  ? 'bg-emerald-50 text-emerald-800 font-medium'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <NavIcon name={item.icon} />
              <span>{t(item.label)}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 space-y-2">
        <Link
          href="/"
          className="block text-center text-xs font-medium text-emerald-700 hover:underline py-1"
        >
          {t({ bn: 'পাবলিক সাইট দেখুন', en: 'View public site' })}
        </Link>
        <p className="text-xs text-gray-500 text-center mb-0">
          {t({ bn: 'কাপ্তাই ইকো ভ্যালি অ্যাডমিন', en: 'Kaptai Eco Valley Admin' })}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 hidden lg:block">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="relative z-10 w-64 max-w-[80vw] bg-white h-full shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-label={t({ bn: 'অ্যাডমিন মেনু', en: 'Admin menu' })}
          >
            {navContent}
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 lg:ml-64 min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
                aria-label={t({ bn: 'মেনু খোলুন', en: 'Open menu' })}
                aria-expanded={mobileOpen}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 hidden sm:block">
                {t({ bn: 'অ্যাডমিন প্যানেল', en: 'Admin Panel' })}
              </h2>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <span className="text-xs sm:text-sm text-gray-600 truncate max-w-[160px] sm:max-w-[260px]">
                {userEmail}
              </span>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/admin/login' })}
                className="text-sm text-gray-700 hover:text-gray-900 font-medium whitespace-nowrap px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                {t({ bn: 'লগ আউট', en: 'Sign out' })}
              </button>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 space-y-6">
          {!dbConfigured && (
            <div
              className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm"
              role="status"
            >
              <strong>{t({ bn: 'ডেটাবেস সংযুক্ত নয়: ', en: 'Database not connected: ' })}</strong>
              {t({
                bn: 'MySQL সংযোগ (DATABASE_URL) কনফিগার করা হয়নি। পাবলিক সাইট সিড ডেটা ব্যবহার করছে; অ্যাডমিন পরিবর্তনগুলো সংরক্ষণের জন্য MySQL সংযোগ প্রয়োজন।',
                en: 'MySQL (DATABASE_URL) is not configured. The public site is running on seed fallback data; admin updates require an active MySQL connection.',
              })}
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
