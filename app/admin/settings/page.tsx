import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { isAdminEmail } from '@/lib/admin';
import { getLocale } from '@/lib/bilingual.server';

export default async function AdminSettingsPage() {
  const session = await auth();
  const locale = await getLocale();

  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    redirect('/admin/login');
  }

  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-medium text-gray-900">{t({ bn: 'সেটিংস', en: 'Settings' })}</h1>
        <p className="text-gray-600 mt-1">{t({ bn: 'সাইটের সাধারণ কনফিগারেশন পরিচালনা করুন', en: 'Manage general site configuration' })}</p>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">{t({ bn: 'সাধারণ কনফিগারেশন', en: 'General Configuration' })}</h3>

        <form action="/api/admin/settings" method="POST" className="space-y-6">
          {/* Site Info Section */}
          <fieldset className="border border-gray-200 rounded-lg p-6">
            <legend className="text-lg font-medium text-gray-900 mb-4">{t({ bn: 'সাইটের তথ্য', en: 'Site Information' })}</legend>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="name_bn" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'সাইটের নাম (বাংলা)', en: 'Site Name (Bangla)' })}
                </label>
                <input
                  id="name_bn"
                  name="name_bn"
                  type="text"
                  defaultValue="কাপ্তাই ইকো ভ্যালি"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label htmlFor="name_en" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'সাইটের নাম (ইংরেজি)', en: 'Site Name (English)' })}
                </label>
                <input
                  id="name_en"
                  name="name_en"
                  type="text"
                  defaultValue="Kaptai Eco Valley"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label htmlFor="location_bn" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'অবস্থান (বাংলা)', en: 'Location (Bangla)' })}
                </label>
                <input
                  id="location_bn"
                  name="location_bn"
                  type="text"
                  defaultValue="লংগদু · রাঙ্গামাটি"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label htmlFor="location_en" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'অবস্থান (ইংরেজি)', en: 'Location (English)' })}
                </label>
                <input
                  id="location_en"
                  name="location_en"
                  type="text"
                  defaultValue="Langadu · Rangamati"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label htmlFor="phone_display" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'ফোন (প্রদর্শন)', en: 'Phone (Display)' })}
                </label>
                <input
                  id="phone_display"
                  name="phone_display"
                  type="text"
                  defaultValue="01577-299381"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label htmlFor="phone_intl" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'ফোন (আন্তর্জাতিক)', en: 'Phone (International)' })}
                </label>
                <input
                  id="phone_intl"
                  name="phone_intl"
                  type="text"
                  defaultValue="+8801577299381"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
            </div>
          </fieldset>

          {/* Contact Section */}
          <fieldset className="border border-gray-200 rounded-lg p-6">
            <legend className="text-lg font-medium text-gray-900 mb-4">{t({ bn: 'যোগাযোগের তথ্য', en: 'Contact Information' })}</legend>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'হোয়াটসঅ্যাপ নম্বর', en: 'WhatsApp Number' })}
                </label>
                <input
                  id="whatsapp"
                  name="whatsapp"
                  type="text"
                  defaultValue="8801577299381"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'ইমেইল ঠিকানা', en: 'Email Address' })}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  defaultValue="hr.kaptaiecovalley@gmail.com"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label htmlFor="facebook" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'ফেসবুক URL', en: 'Facebook URL' })}
                </label>
                <input
                  id="facebook"
                  name="facebook"
                  type="url"
                  defaultValue="https://www.facebook.com/profile.php?id=61577294574474"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label htmlFor="bookingForm" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'বুকিং ফর্ম URL', en: 'Booking Form URL' })}
                </label>
                <input
                  id="bookingForm"
                  name="bookingForm"
                  type="url"
                  defaultValue="https://forms.gle/ehNhBTfyP1A5JRkB8"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
            </div>
          </fieldset>

          {/* Address Section */}
          <fieldset className="border border-gray-200 rounded-lg p-6">
            <legend className="text-lg font-medium text-gray-900 mb-4">{t({ bn: 'ঠিকানা', en: 'Address' })}</legend>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="address_bn" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'ঠিকানা (বাংলা)', en: 'Address (Bangla)' })}
                </label>
                <textarea
                  id="address_bn"
                  name="address_bn"
                  rows={3}
                  defaultValue="কাপ্তাই ইকো ভ্যালি, লংগদু, রাঙ্গামাটি"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label htmlFor="address_en" className="block text-sm font-medium text-gray-700 mb-1">
                  {t({ bn: 'ঠিকানা (ইংরেজি)', en: 'Address (English)' })}
                </label>
                <textarea
                  id="address_en"
                  name="address_en"
                  rows={3}
                  defaultValue="Kaptai Eco Valley, Langadu, Rangamati"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
            </div>
          </fieldset>

          {/* Submit */}
          <div className="flex justify-end pt-4 border-t border-gray-200">
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none"
            >
              {t({ bn: 'সেটিংস সংরক্ষণ', en: 'Save Settings' })}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}