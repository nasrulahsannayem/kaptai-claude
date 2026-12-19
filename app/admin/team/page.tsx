import { redirect } from 'next/navigation';
import { asc } from 'drizzle-orm';
import { db } from '@/db';
import { teamMembers } from '@/db/schema';
import { resolveCurrentAdmin } from '@/lib/api-guard';
import { hasPermission } from '@/lib/rbac';
import { getLocale } from '@/lib/bilingual.server';
import { isDatabaseConfigured } from '@/lib/db-error';
import { AdminAccessDenied } from '@/components/admin/AdminAccessDenied';
import { TeamManagerClient, type AdminTeamRow } from '@/components/admin/TeamManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminTeamPage() {
  const resolution = await resolveCurrentAdmin();
  const locale = await getLocale();

  if (resolution.status !== 'ok') {
    redirect('/admin/login');
  }

  if (!hasPermission(resolution.admin.role, resolution.admin.permissions, 'team', 'view')) {
    return <AdminAccessDenied locale={locale} />;
  }

  const canManage = hasPermission(
    resolution.admin.role,
    resolution.admin.permissions,
    'team',
    'manage'
  );

  let initialMembers: AdminTeamRow[] = [];
  let dbUnavailable = !isDatabaseConfigured();

  if (!dbUnavailable) {
    try {
      const rows = await db
        .select()
        .from(teamMembers)
        .orderBy(asc(teamMembers.displayOrder), asc(teamMembers.id));
      initialMembers = rows.map((r) => ({
        id: r.id,
        name: r.name,
        role: r.role,
        phone: r.phone,
        image: r.image,
        displayOrder: r.displayOrder,
      }));
    } catch (error) {
      console.error('Failed to load team members:', error);
      dbUnavailable = true;
    }
  }

  return (
    <TeamManagerClient
      initialMembers={initialMembers}
      canManage={canManage}
      dbUnavailable={dbUnavailable}
      locale={locale}
    />
  );
}