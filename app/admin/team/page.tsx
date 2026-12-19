import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { isAdminEmail } from '@/lib/admin';
import { getLocale } from '@/lib/bilingual.server';

export default async function AdminTeamPage() {
  const session = await auth();
  const locale = await getLocale();

  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    redirect('/admin/login');
  }

  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-medium text-gray-900">{t({ bn: 'টিম ম্যানেজমেন্ট', en: 'Team Management' })}</h1>
        <p className="text-gray-600 mt-1">{t({ bn: 'ম্যানেজমেন্ট টিম ও স্টেকহোল্ডার যোগ, সম্পাদনা ও মুছুন', en: 'Add, edit, and remove management team members and stakeholders' })}</p>
      </div>

      {/* Add Team Member Form */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">{t({ bn: 'নতুন টিম মেম্বার যোগ করুন', en: 'Add New Team Member' })}</h3>
        <form action="/api/admin/team" method="POST" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">{t({ bn: 'নাম *', en: 'Name *' })}</label>
            <input
              id="name"
              name="name"
              type="text"
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            />
          </div>
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">{t({ bn: 'ভূমিকা *', en: 'Role *' })}</label>
            <input
              id="role"
              name="role"
              type="text"
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">{t({ bn: 'ফোন *', en: 'Phone *' })}</label>
            <input
              id="phone"
              name="phone"
              type="text"
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            />
          </div>
          <div>
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">{t({ bn: 'ছবির URL *', en: 'Image URL *' })}</label>
            <input
              id="image"
              name="image"
              type="url"
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4 flex items-end">
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none"
            >
              {t({ bn: 'টিম মেম্বার যোগ করুন', en: 'Add Team Member' })}
            </button>
          </div>
        </form>
      </div>

      {/* Existing Team Members */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium leading-6 text-gray-900">{t({ bn: 'বর্তমান টিম মেম্বার', en: 'Current Team Members' })}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'ছবি', en: 'Image' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'নাম', en: 'Name' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'ভূমিকা', en: 'Role' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'ফোন', en: 'Phone' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'ক্রম', en: 'Order' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'কার্যকরতা', en: 'Actions' })}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-900">No team members yet</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">—</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">—</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">—</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}