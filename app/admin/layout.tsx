import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { resolveCurrentAdmin } from '@/lib/api-guard';
import { getLocale } from '@/lib/bilingual.server';
import { isDatabaseConfigured } from '@/lib/db-error';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Panel',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const resolution = await resolveCurrentAdmin();

  if (resolution.status !== 'ok') {
    return <>{children}</>;
  }

  const locale = await getLocale();
  const dbConfigured = isDatabaseConfigured();
  const { admin } = resolution;

  return (
    <AdminShell
      user={{
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions,
        mustChangePassword: admin.mustChangePassword,
      }}
      locale={locale}
      dbConfigured={dbConfigured}
    >
      {children}
    </AdminShell>
  );
}
