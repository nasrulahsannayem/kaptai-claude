import Link from 'next/link';
import { redirect } from 'next/navigation';
import { count, desc, eq } from 'drizzle-orm';
import { Calendar, FileText, Users, Settings, ShieldCheck, UserCog } from 'lucide-react';
import { db } from '@/db';
import { adminUsers, bookings, faqs, gallery, stays, teamMembers } from '@/db/schema';
import { resolveCurrentAdmin } from '@/lib/api-guard';
import { getLocale } from '@/lib/bilingual.server';
import { isDatabaseConfigured } from '@/lib/db-error';
import { ROLE_LABELS, canAccessAnyContent, hasPermission } from '@/lib/rbac';
import { getStatusMeta } from '@/lib/booking-status';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const resolution = await resolveCurrentAdmin();
  const locale = await getLocale();

  if (resolution.status !== 'ok') {
    redirect('/admin/login');
  }

  const { admin } = resolution;
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const canBookings = hasPermission(admin.role, admin.permissions, 'bookings', 'view');
  const canContent = canAccessAnyContent(admin.role, admin.permissions, 'view');
  const canTeam = hasPermission(admin.role, admin.permissions, 'team', 'view');
  const canSettings = hasPermission(admin.role, admin.permissions, 'settings', 'view');
  const isSuper = admin.role === 'super_admin';

  let counts = {
    bookings: 0,
    pending: 0,
    stays: 0,
    gallery: 0,
    faqs: 0,
    team: 0,
    admins: 0,
  };
  let recentBookings: Array<{
    id: number;
    guestName: string;
    room: string | null;
    status: string | null;
    checkIn: Date;
    amount: string;
  }> = [];

  if (isDatabaseConfigured()) {
    try {
      const [
        totalBookingsRes,
        pendingBookingsRes,
        staysRes,
        galleryRes,
        faqsRes,
        teamRes,
        adminsRes,
        recentRows,
      ] = await Promise.all([
        db.select({ n: count() }).from(bookings),
        db.select({ n: count() }).from(bookings).where(eq(bookings.status, 'pending')),
        db.select({ n: count() }).from(stays),
        db.select({ n: count() }).from(gallery),
        db.select({ n: count() }).from(faqs),
        db.select({ n: count() }).from(teamMembers),
        isSuper ? db.select({ n: count() }).from(adminUsers) : Promise.resolve([{ n: 0 }]),
        canBookings
          ? db
              .select({
                id: bookings.id,
                guestName: bookings.guestName,
                room: bookings.room,
                status: bookings.status,
                checkIn: bookings.checkIn,
                amount: bookings.amount,
              })
              .from(bookings)
              .orderBy(desc(bookings.createdAt), desc(bookings.id))
              .limit(6)
          : Promise.resolve([]),
      ]);

      counts = {
        bookings: Number(totalBookingsRes[0]?.n ?? 0),
        pending: Number(pendingBookingsRes[0]?.n ?? 0),
        stays: Number(staysRes[0]?.n ?? 0),
        gallery: Number(galleryRes[0]?.n ?? 0),
        faqs: Number(faqsRes[0]?.n ?? 0),
        team: Number(teamRes[0]?.n ?? 0),
        admins: Number(adminsRes[0]?.n ?? 0),
      };
      recentBookings = recentRows;
    } catch (error) {
      console.error('[admin/dashboard] Failed to load overview stats:', error);
    }
  }

  const shortcuts = [
    {
      href: '/admin/bookings',
      icon: Calendar,
      title: { bn: 'বুকিং পরিচালনা', en: 'Bookings' },
      desc: { bn: 'রিজার্ভেশন, স্ট্যাটাস ও পেমেন্ট হিসাব দেখুন', en: 'Track guest stays, check-ins, and dues' },
      visible: canBookings,
    },
    {
      href: '/admin/content',
      icon: FileText,
      title: { bn: 'কন্টেন্ট CMS', en: 'Content CMS' },
      desc: { bn: 'স্টে, খাবার, গ্যালারি ও FAQ এডিট করুন', en: 'Update stays, meals, gallery photos, and FAQs' },
      visible: canContent,
    },
    {
      href: '/admin/team',
      icon: Users,
      title: { bn: 'টিম ম্যানেজমেন্ট', en: 'Team Members' },
      desc: { bn: 'টিম মেম্বার যোগ ও আপডেট করুন', en: 'Manage team profiles shown on the website' },
      visible: canTeam,
    },
    {
      href: '/admin/settings',
      icon: Settings,
      title: { bn: 'সাইট সেটিংস', en: 'Site Settings' },
      desc: { bn: 'ফোন, হোয়াটসঅ্যাপ, ঠিকানা ও ম্যাপ লিংক', en: 'Contact numbers, WhatsApp, address, and links' },
      visible: canSettings,
    },
    {
      href: '/admin/users',
      icon: ShieldCheck,
      title: { bn: 'ইউজার ও রোল', en: 'Users & Roles' },
      desc: { bn: 'নতুন অ্যাডমিন ও মডিউল পারমিশন পরিচালনা', en: 'Manage accounts, role presets, and passwords' },
      visible: isSuper,
    },
    {
      href: '/admin/account',
      icon: UserCog,
      title: { bn: 'আমার অ্যাকাউন্ট', en: 'My Account' },
      desc: { bn: 'নাম, ইমেইল এবং পাসওয়ার্ড পরিবর্তন করুন', en: 'Update your display name, email, or password' },
      visible: true,
    },
  ].filter((item) => item.visible);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-medium text-slate-900">
          {t({ bn: `স্বাগতম, ${admin.name}`, en: `Welcome, ${admin.name}` })}
        </h1>
        <p className="text-sm text-slate-600 mt-1 mb-0">
          {ROLE_LABELS[admin.role]?.[locale] ?? admin.role} · {admin.email}
        </p>
      </div>

      {/* Live Overview Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {canBookings && (
          <>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">{t({ bn: 'মোট বুকিং', en: 'Total Bookings' })}</div>
              <div className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{counts.bookings}</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">{t({ bn: 'অপেক্ষমান', en: 'Pending' })}</div>
              <div className="text-2xl font-semibold text-amber-700 mt-1 tabular-nums">{counts.pending}</div>
            </div>
          </>
        )}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">{t({ bn: 'স্টে ক্যাটাগরি', en: 'Stay Types' })}</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{counts.stays}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">{t({ bn: 'গ্যালারি ছবি', en: 'Gallery Items' })}</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{counts.gallery}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">{t({ bn: 'প্রশ্নোত্তর', en: 'FAQs' })}</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{counts.faqs}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">{isSuper ? t({ bn: 'অ্যাডমিন ইউজার', en: 'Admin Users' }) : t({ bn: 'টিম সদস্য', en: 'Team Members' })}</div>
          <div className="text-2xl font-semibold text-emerald-700 mt-1 tabular-nums">
            {isSuper ? counts.admins : counts.team}
          </div>
        </div>
      </div>

      {/* Quick Module Access */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {shortcuts.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-400 hover:shadow-sm transition-all no-underline flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-900">{t(card.title)}</h2>
                <p className="text-xs text-slate-600 mt-1 mb-0">{t(card.desc)}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Bookings Preview */}
      {canBookings && recentBookings.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'সাম্প্রতিক বুকিং', en: 'Recent Bookings' })}
            </h2>
            <Link href="/admin/bookings" className="text-xs font-medium text-emerald-700 hover:underline no-underline">
              {t({ bn: 'সব দেখুন', en: 'View all' })}
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentBookings.map((b) => {
              const meta = getStatusMeta(b.status);
              return (
                <div key={b.id} className="px-5 py-3 flex items-center justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 truncate">
                      #{b.id} · {b.guestName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {b.room || '—'} · {new Date(b.checkIn).toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-GB')}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-medium text-slate-700 tabular-nums">
                      ৳{Math.round(Number(b.amount || 0)).toLocaleString('en-US')}
                    </span>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${meta.badgeClass}`}>
                      {meta.label[locale]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}