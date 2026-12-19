import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { isAdminEmail } from '@/lib/admin';
import { getLocale } from '@/lib/bilingual.server';
import { isDatabaseConfigured } from '@/lib/db-error';
import { db } from '@/db';
import { bookings } from '@/db/schema';
import { desc } from 'drizzle-orm';

export default async function AdminBookingsPage() {
  const session = await auth();
  const locale = await getLocale();

  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    redirect('/admin/login');
  }

  const t = (obj: { bn: string; en: string }) => obj[locale];

  let bookingsData: any[] = [];
  let dbUnavailable = !isDatabaseConfigured();

  if (!dbUnavailable) {
    try {
      bookingsData = await db.select().from(bookings).orderBy(desc(bookings.createdAt)).limit(50);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
      dbUnavailable = true;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-medium text-gray-900">{t({ bn: 'বুকিংস', en: 'Bookings' })}</h1>
        <p className="text-gray-600 mt-1">{t({ bn: 'সাম্প্রতিক বুকিং রিকোয়েস্ট দেখুন ও পরিচালনা করুন', en: 'View and manage recent booking requests' })}</p>
      </div>

      {dbUnavailable && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm" role="status">
          {t({
            bn: 'বুকিং ডেটাবেস এই মুহূর্তে সংযুক্ত নয়। MySQL সংযোগ চালু হলে এখানে সকল বুকিং রিকোয়েস্ট দেখা যাবে।',
            en: 'The booking database is currently unavailable. Once MySQL is connected, guest booking requests will appear here.',
          })}
        </div>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium leading-6 text-gray-900">{t({ bn: 'সাম্প্রতিক বুকিংস', en: 'Recent Bookings' })}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'নাম', en: 'Name' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'ইমেইল', en: 'Email' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'ফোন', en: 'Phone' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'স্টে', en: 'Stay' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'চেক-ইন', en: 'Check-in' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'চেক-আউট', en: 'Check-out' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'অতিথি', en: 'Guests' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'স্ট্যাটাস', en: 'Status' })}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t({ bn: 'তারিখ', en: 'Date' })}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bookingsData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-gray-500">
                    {dbUnavailable
                      ? t({ bn: 'ডেটাবেস সংযোগ না থাকায় বুকিং লোড করা যায়নি', en: 'Unable to load bookings while database is offline' })
                      : t({ bn: 'কোনো বুকিং খুঁজে পাওয়া যায়নি', en: 'No bookings found' })}
                  </td>
                </tr>
              ) : (
                bookingsData.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">{booking.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">{booking.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">{booking.phone}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">{booking.staySlug}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">{new Date(booking.checkIn).toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-US')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">{new Date(booking.checkOut).toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-US')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">{booking.guests}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                        booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {t({
                          bn: booking.status === 'confirmed' ? 'নিশ্চিত' : booking.status === 'cancelled' ? 'বাতিল' : 'অপেক্ষমান',
                          en: booking.status.charAt(0).toUpperCase() + booking.status.slice(1),
                        })}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">{new Date(booking.createdAt).toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-US')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}