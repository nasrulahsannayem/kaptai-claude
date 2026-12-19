import { redirect } from 'next/navigation';
import { resolveCurrentAdmin } from '@/lib/api-guard';
import { getLocale } from '@/lib/bilingual.server';
import { AdminAccessDenied } from '@/components/admin/AdminAccessDenied';
import { UsersClient } from '@/components/admin/UsersClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const resolution = await resolveCurrentAdmin();
  const locale = await getLocale();

  if (resolution.status !== 'ok') {
    redirect('/admin/login');
  }

  if (resolution.admin.role !== 'super_admin') {
    return <AdminAccessDenied locale={locale} />;
  }

  return <UsersClient currentAdminId={resolution.admin.id} locale={locale} />;
}
