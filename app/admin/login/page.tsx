import { Suspense } from 'react';
import type { Metadata } from 'next';
import { isDatabaseConfigured } from '@/lib/db-error';
import { AdminLoginClient } from './AdminLoginClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  const dbConfigured = isDatabaseConfigured();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AdminLoginClient dbConfigured={dbConfigured} />
    </Suspense>
  );
}
