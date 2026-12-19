import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { auth } from '@/auth';
import { isAdminEmail } from '@/lib/admin';
import { getLocale } from '@/lib/bilingual.server';
import { isDatabaseConfigured } from '@/lib/db-error';
import { AdminShell } from '@/components/admin/AdminShell';

export const metadata: Metadata = {
  title: 'Admin Panel',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const email = session?.user?.email;

  // Allow /admin/login to render without admin chrome and without redirect loops.
  // Protected /admin/* routes are gated by middleware.ts and each page's own auth check.
  if (!email || !isAdminEmail(email)) {
    return <>{children}</>;
  }

  const locale = await getLocale();
  const dbConfigured = isDatabaseConfigured();

  return (
    <AdminShell userEmail={email} locale={locale} dbConfigured={dbConfigured}>
      {children}
    </AdminShell>
  );
}