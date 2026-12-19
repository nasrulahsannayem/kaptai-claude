import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { isAdminEmail } from '@/lib/admin';
import { getLocale } from '@/lib/bilingual.server';

const CONTENT_SECTIONS = [
  { key: 'hero', label: { bn: 'হিরো সেকশন', en: 'Hero Section' }, desc: { bn: 'হিরো স্লাইড, শিরোনাম, সাবটাইটেল, তথ্য', en: 'Hero slides, headline, subheadline, facts' } },
  { key: 'stays', label: { bn: 'থাকার ধরন ও ইউনিট', en: 'Stay Types & Units' }, desc: { bn: 'ট্রি হাউজ, কটেজ, জুমঘর, টেন্ট এবং তাদের ইউনিট', en: 'Tree house, cottage, jumghor, tent types and units' } },
  { key: 'posters', label: { bn: 'পোস্টার কার্ড', en: 'Poster Cards' }, desc: { bn: 'প্যাকেজ পোস্টার কার্ডের শিরোনাম ও হিন্ট', en: 'Package poster card titles and hints' } },
  { key: 'experiences', label: { bn: 'অনুভব ও এক্টিভিটি', en: 'Experiences & Activities' }, desc: { bn: 'সুইমিং, বোটিং, গেমস, হ্যামক, ক্যাম্পফায়ার', en: 'Swimming, boating, games, hammocks, campfire' } },
  { key: 'ecoStrip', label: { bn: 'ইকো স্ট্রিপ', en: 'Eco Strip' }, desc: { bn: 'সোলার, ওয়াইফাই, লাইফ জ্যাকেট, বোট পিক-আপ, ওয়াশরুম', en: 'Solar, Wi-Fi, life jackets, boat pick-up, washrooms' } },
  { key: 'meals', label: { bn: 'খাবার চার্ট', en: 'Meal Chart' }, desc: { bn: 'দুপুর, সন্ধ্যা, রাত, সকালের খাবারের বিস্তারিত', en: 'Lunch, evening snack, dinner, breakfast details' } },
  { key: 'gallery', label: { bn: 'গ্যালারি', en: 'Gallery' }, desc: { bn: 'লেক, স্টে, এক্টিভিটি, ক্যাম্পিং, যাত্রাপথ ছবি', en: 'Lake, stays, activities, camping, journey photos' } },
  { key: 'faqs', label: { bn: 'প্রশ্নোত্তর', en: 'FAQs' }, desc: { bn: 'বুকিং, থাকা, খাবার, যাতায়াত, ফান, নিয়ম ক্যাটাগরি', en: 'Booking, stay, food, reach, fun, rules categories' } },
  { key: 'booking', label: { bn: 'বুকিং সেকশন', en: 'Booking Section' }, desc: { bn: 'বুকিং প্রক্রিয়া, নিয়ম, যোগাযোগের তথ্য', en: 'Booking process, rules, contact info' } },
  { key: 'reach', label: { bn: 'যাতায়াত নির্দেশনা', en: 'Getting Here' }, desc: { bn: 'রাঙ্গামাটি ও ঢাকা থেকে রুট, লঞ্চ সময়, পিক-আপ', en: 'Routes from Rangamati & Dhaka, launch times, pick-up' } },
  { key: 'team', label: { bn: 'টিম মেম্বার', en: 'Team Members' }, desc: { bn: 'ম্যানেজমেন্ট টিমের নাম, ভূমিকা, ফোন, ছবি', en: 'Management team names, roles, phones, images' } },
];

export default async function AdminContentPage() {
  const session = await auth();
  const locale = await getLocale();

  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    redirect('/admin/login');
  }

  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-medium text-gray-900">{t({ bn: 'কন্টেন্ট ম্যানেজমেন্ট', en: 'Content Management' })}</h1>
        <p className="text-gray-600 mt-1">{t({ bn: 'সাইটের সকল পাবলিক কন্টেন্ট এডিট করুন। পরিবর্তন সেভ করলে সিড JSON আপডেট হবে।', en: 'Edit all public site content. Changes will update the seed JSON on save.' })}</p>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium leading-6 text-gray-900">{t({ bn: 'কন্টেন্ট সেকশনসমূহ', en: 'Content Sections' })}</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {CONTENT_SECTIONS.map((section) => (
            <div key={section.key} className="px-6 py-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{t(section.label)}</h4>
                <p className="text-sm text-gray-500 mt-0.5">{t(section.desc)}</p>
              </div>
              <button
                className="ml-4 px-4 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
              >
                {t({ bn: 'সংশোধন', en: 'Edit' })}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Re-seed button */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium leading-6 text-gray-900">{t({ bn: 'ডেটাবেস রি-সিড করুন', en: 'Re-seed Database' })}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{t({ bn: 'সিড JSON থেকে ডেটাবেসে সব কন্টেন্ট পুনরায় লোড করুন', en: 'Reload all content from seed JSON into the database' })}</p>
          </div>
          <button
            className="px-4 py-2 text-sm font-medium text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition-colors"
          >
            {t({ bn: 'ডেটাবেস রি-সিড করুন', en: 'Re-seed Database' })}
          </button>
        </div>
      </div>
    </div>
  );
}