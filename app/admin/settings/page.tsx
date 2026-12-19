import { redirect } from 'next/navigation';
import { resolveCurrentAdmin } from '@/lib/api-guard';
import { hasPermission } from '@/lib/rbac';
import { getLocale } from '@/lib/bilingual.server';
import { getSettings } from '@/lib/db-content';
import { AdminAccessDenied } from '@/components/admin/AdminAccessDenied';
import { SettingsFormClient } from '@/components/admin/SettingsFormClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const resolution = await resolveCurrentAdmin();
  const locale = await getLocale();

  if (resolution.status !== 'ok') {
    redirect('/admin/login');
  }

  if (!hasPermission(resolution.admin.role, resolution.admin.permissions, 'settings', 'view')) {
    return <AdminAccessDenied locale={locale} />;
  }

  const initialSite = await getSettings();
  const canManage = hasPermission(
    resolution.admin.role,
    resolution.admin.permissions,
    'settings',
    'manage'
  );
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-medium text-slate-900">
          {t({ bn: 'সেটিংস', en: 'Settings' })}
        </h1>
        <p className="text-sm text-slate-600 mt-1 mb-0">
          {t({
            bn: 'সাইটের সাধারণ তথ্য, যোগাযোগ, ম্যাপ এবং হোয়াটসঅ্যাপ সেটিংস পরিচালনা করুন।',
            en: 'Manage general site configuration, contact links, maps, and WhatsApp greetings.',
          })}
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <SettingsFormClient initialSite={initialSite} canManage={canManage} locale={locale} />
      </div>
    </div>
  );
}
