'use client';

import { useState, useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  Calendar,
  FileText,
  Users,
  Settings,
  ShieldCheck,
  UserCog,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import type { Locale } from '@/lib/bilingual';
import {
  ROLE_LABELS,
  canAccessAnyContent,
  hasPermission,
  type AdminRole,
  type PermissionMap,
} from '@/lib/rbac';

export interface AdminShellUser {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  permissions: PermissionMap;
  mustChangePassword: boolean;
}

interface AdminShellProps {
  children: ReactNode;
  user: AdminShellUser;
  locale: Locale;
  dbConfigured: boolean;
}

interface NavItem {
  href: string;
  label: { bn: string; en: string };
  icon: typeof LayoutDashboard;
  visible: boolean;
}

function getPageTitle(pathname: string, locale: Locale): string {
  const map: Array<[string, { bn: string; en: string }]> = [
    ['/admin/users', { bn: 'ইউজার ও রোল', en: 'Users & Roles' }],
    ['/admin/account', { bn: 'আমার অ্যাকাউন্ট', en: 'My Account' }],
    ['/admin/bookings', { bn: 'বুকিং', en: 'Bookings' }],
    ['/admin/content', { bn: 'কন্টেন্ট', en: 'Content' }],
    ['/admin/team', { bn: 'টিম', en: 'Team' }],
    ['/admin/settings', { bn: 'সেটিংস', en: 'Settings' }],
    ['/admin', { bn: 'ড্যাশবোর্ড', en: 'Dashboard' }],
  ];
  for (const [prefix, label] of map) {
    if (prefix === '/admin' ? pathname === '/admin' : pathname.startsWith(prefix)) {
      return label[locale];
    }
  }
  return locale === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel';
}

export function AdminShell({ children, user, locale, dbConfigured }: AdminShellProps) {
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

  const navItems: NavItem[] = [
    {
      href: '/admin',
      label: { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
      icon: LayoutDashboard,
      visible: true,
    },
    {
      href: '/admin/bookings',
      label: { bn: 'বুকিং', en: 'Bookings' },
      icon: Calendar,
      visible: hasPermission(user.role, user.permissions, 'bookings', 'view'),
    },
    {
      href: '/admin/content',
      label: { bn: 'কন্টেন্ট', en: 'Content' },
      icon: FileText,
      visible: canAccessAnyContent(user.role, user.permissions, 'view'),
    },
    {
      href: '/admin/team',
      label: { bn: 'টিম', en: 'Team' },
      icon: Users,
      visible: hasPermission(user.role, user.permissions, 'team', 'view'),
    },
    {
      href: '/admin/settings',
      label: { bn: 'সেটিংস', en: 'Settings' },
      icon: Settings,
      visible: hasPermission(user.role, user.permissions, 'settings', 'view'),
    },
    {
      href: '/admin/users',
      label: { bn: 'ইউজার ও রোল', en: 'Users & Roles' },
      icon: ShieldCheck,
      visible: user.role === 'super_admin',
    },
    {
      href: '/admin/account',
      label: { bn: 'আমার অ্যাকাউন্ট', en: 'My Account' },
      icon: UserCog,
      visible: true,
    },
  ];

  const roleLabel = ROLE_LABELS[user.role]?.[locale] ?? user.role;
  const pageTitle = getPageTitle(pathname, locale);

  const navContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-between gap-3 px-5 h-16 border-b border-slate-200">
        <Link href="/admin" className="flex items-center gap-2.5 no-underline min-w-0">
          <img
            src="/img/logo.png"
            alt=""
            width={32}
            height={32}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
          />
          <span className="font-display font-medium text-base text-slate-900 truncate whitespace-nowrap">
            Kaptai Eco Valley
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label={t({ bn: 'মেনু বন্ধ করুন', en: 'Close menu' })}
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <nav
        className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
        aria-label={t({ bn: 'অ্যাডমিন নেভিগেশন', en: 'Admin navigation' })}
      >
        {navItems
          .filter((item) => item.visible)
          .map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors no-underline whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 font-medium'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>{t(item.label)}</span>
              </Link>
            );
          })}
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-3">
        <div className="text-xs text-slate-600 px-1 space-y-0.5">
          <div className="font-medium text-slate-900 truncate">{user.name}</div>
          <div className="truncate text-slate-500">
            {roleLabel} · {user.email}
          </div>
        </div>
        <Link
          href="/"
          className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700 hover:underline py-1 no-underline"
        >
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t({ bn: 'পাবলিক সাইট দেখুন', en: 'View public site' })}</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <aside className="fixed inset-y-0 left-0 z-40 w-60 bg-white border-r border-slate-200 hidden lg:block">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="relative z-10 w-64 max-w-[82vw] bg-white h-full border-r border-slate-200"
            role="dialog"
            aria-modal="true"
            aria-label={t({ bn: 'অ্যাডমিন মেনু', en: 'Admin menu' })}
          >
            {navContent}
          </aside>
        </div>
      )}

      <main className="flex-1 lg:ml-60 min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label={t({ bn: 'মেনু খোলুন', en: 'Open menu' })}
                aria-expanded={mobileOpen}
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2 text-sm min-w-0 truncate">
                <span className="text-slate-400 hidden sm:inline">
                  {t({ bn: 'অ্যাডমিন', en: 'Admin' })}
                </span>
                <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="font-semibold text-slate-900 truncate">{pageTitle}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/admin/account"
                className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 no-underline whitespace-nowrap"
              >
                <span className="font-medium text-slate-900 max-w-[140px] truncate">{user.name}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span>{roleLabel}</span>
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/admin/login?notice=signed_out' })}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-700 hover:text-slate-900 font-medium whitespace-nowrap px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t({ bn: 'লগ আউট', en: 'Sign out' })}</span>
              </button>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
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

          {user.mustChangePassword && pathname !== '/admin/account' && (
            <div
              className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm flex flex-wrap items-center justify-between gap-3"
              role="status"
            >
              <span>
                {t({
                  bn: 'নিরাপত্তার জন্য অনুগ্রহ করে আপনার অস্থায়ী পাসওয়ার্ডটি পরিবর্তন করুন।',
                  en: 'For security, please change your temporary password.',
                })}
              </span>
              <Link
                href="/admin/account"
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-700 text-white hover:bg-amber-800 whitespace-nowrap no-underline"
              >
                {t({ bn: 'পাসওয়ার্ড পরিবর্তন', en: 'Change password' })}
              </Link>
            </div>
          )}

          {children}
        </div>
      </main>
    </div>
  );
}
