import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ReactNode } from 'react';

const ADMIN_NAV = [
  { href: '/admin', label: { bn: 'ড্যাশবোর্ড', en: 'Dashboard' }, icon: 'layout-dashboard' },
  { href: '/admin/settings', label: { bn: 'সেটিংস', en: 'Settings' }, icon: 'settings' },
  { href: '/admin/team', label: { bn: 'টিম', en: 'Team' }, icon: 'users' },
  { href: '/admin/content', label: { bn: 'কন্টেন্ট', en: 'Content' }, icon: 'file-text' },
  { href: '/admin/bookings', label: { bn: 'বুকিং', en: 'Bookings' }, icon: 'calendar' },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user?.email) {
    redirect('/admin/login');
  }

  const locale = (await import('@/lib/bilingual.server')).getLocaleSync();
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <html lang={locale}>
      <head>
        <title>{t({ bn: 'অ্যাডমিন প্যানেল', en: 'Admin Panel' })} | Kaptai Eco Valley</title>
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 hidden lg:block">
            <div className="flex flex-col h-full">
              {/* Logo */}
              <div className="flex items-center gap-3 p-6 border-b border-gray-200">
                <svg className="w-10 h-10 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v12M4 8h12M4 12h12M4 16h12M4 20h12" />
                </svg>
                <div>
                  <h1 className="font-display font-medium text-xl text-gray-900">Kaptai Eco Valley</h1>
                  <p className="text-xs text-gray-500 font-medium tracking-wider uppercase">Admin Panel</p>
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {ADMIN_NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                  >
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {item.icon === 'layout-dashboard' && (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      )}
                      {item.icon === 'settings' && (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      )}
                      {item.icon === 'users' && (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      )}
                      {item.icon === 'file-text' && (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      )}
                      {item.icon === 'calendar' && (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      )}
                    </svg>
                    <span>{t(item.label)}</span>
                  </Link>
                ))}
              </nav>

              {/* Footer */}
              <div className="p-4 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">
                  {t({ bn: 'কাপ্তাই ইকো ভ্যালি অ্যাডমিন', en: 'Kaptai Eco Valley Admin' })}
                </p>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <main className="flex-1 lg:ml-64">
            {/* Top bar */}
            <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
              <div className="flex items-center justify-between h-16 px-6">
                <div className="flex items-center gap-4">
                  {/* Mobile menu button */}
                  <button
                    className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
                    aria-label="Open menu"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                  <h2 className="text-xl font-semibold text-gray-900 hidden sm:block">
                    {t({ bn: 'অ্যাডমিন প্যানেল', en: 'Admin Panel' })}
                  </h2>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">{session.user.email}</span>
                  <form action="/api/auth/signout" method="POST">
                    <button type="submit" className="text-sm text-gray-600 hover:text-gray-900 font-medium">
                      {t({ bn: 'লগ আউট', en: 'Sign out' })}
                    </button>
                  </form>
                </div>
              </div>
            </header>

            {/* Page content */}
            <div className="p-6 lg:p-8">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}