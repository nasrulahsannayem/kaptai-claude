import { redirect } from 'next/navigation';
import { resolveCurrentAdmin } from '@/lib/api-guard';
import { getLocale } from '@/lib/bilingual.server';
import { AccountClient } from '@/components/admin/AccountClient';

export const dynamic = 'force-dynamic';

export default async function AdminAccountPage() {
  const resolution = await resolveCurrentAdmin();
  const locale = await getLocale();

  if (resolution.status !== 'ok') {
    redirect('/admin/login');
  }

  return (
    <AccountClient
      user={{
        id: resolution.admin.id,
        name: resolution.admin.name,
        email: resolution.admin.email,
        role: resolution.admin.role,
        permissions: resolution.admin.permissions,
        mustChangePassword: resolution.admin.mustChangePassword,
      }}
      locale={locale}
    />
  );
}
