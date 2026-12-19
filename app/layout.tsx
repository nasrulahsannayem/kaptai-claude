import type { Metadata, Viewport } from 'next';
import { Inter, Tiro_Bangla, Fraunces } from 'next/font/google';
import './globals.css';
import './styles/site.css';
import { SessionProviderWrapper } from '@/components/session-provider';
import { getLocale, type Locale, LANG_COOKIE } from '@/lib/bilingual.server';
import { SITE } from '@/lib/content';

// Fonts
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const tiroBangla = Tiro_Bangla({ subsets: ['bengali'], variable: '--font-tiro-bangla', display: 'swap', weight: '400' });
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', display: 'swap' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f2a2c',
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return {
    title: {
      default: t({ bn: 'কাপ্তাই ইকো ভ্যালি', en: 'Kaptai Eco Valley' }),
      template: `%s | ${t({ bn: 'কাপ্তাই ইকো ভ্যালি', en: 'Kaptai Eco Valley' })}`,
    },
    description: t({
      bn: 'রাঙ্গামাটির লংগদুতে কাপ্তাই লেকের তীরে ১০০% সোলারে চলা ইকো রিসোর্ট। ট্রি হাউজ, কটেজ, জুমঘর বা টেন্ট — থাকুন প্রকৃতির ঠিক মাঝখানে।',
      en: 'A 100% solar-powered eco resort on Kaptai Lake in Langadu, Rangamati. Tree houses, cottages, jumghors or tents — stay right inside nature.',
    }),
    keywords: ['eco resort', 'Kaptai Lake', 'Rangamati', 'tree house', 'cottage', 'camping', 'jumghor', 'বাংলা'],
    authors: [{ name: 'Kaptai Eco Valley' }],
    creator: 'Kaptai Eco Valley',
    publisher: 'Kaptai Eco Valley',
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: locale === 'bn' ? 'bn_BD' : 'en_US',
      url: SITE.domain,
      siteName: t({ bn: 'কাপ্তাই ইকো ভ্যালি', en: 'Kaptai Eco Valley' }),
      title: t({ bn: 'কাপ্তাই ইকো ভ্যালি', en: 'Kaptai Eco Valley' }),
      description: t({
        bn: 'রাঙ্গামাটির লংগদুতে কাপ্তাই লেকের তীরে ১০০% সোলারে চলা ইকো রিসোর্ট।',
        en: 'A 100% solar-powered eco resort on Kaptai Lake in Langadu, Rangamati.',
      }),
      images: [
        {
          url: `${SITE.domain}/img/og-cover.jpg`,
          width: 1200,
          height: 630,
          alt: t({ bn: 'কাপ্তাই ইকো ভ্যালি', en: 'Kaptai Eco Valley' }),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t({ bn: 'কাপ্তাই ইকো ভ্যালি', en: 'Kaptai Eco Valley' }),
      description: t({
        bn: 'রাঙ্গামাটির লংগদুতে কাপ্তাই লেকের তীরে ১০০% সোলারে চলা ইকো রিসোর্ট।',
        en: 'A 100% solar-powered eco resort on Kaptai Lake in Langadu, Rangamati.',
      }),
      images: [`${SITE.domain}/img/og-cover.jpg`],
    },
    alternates: {
      canonical: SITE.domain,
      languages: {
        bn: `${SITE.domain}/bn`,
        en: `${SITE.domain}/en`,
      },
    },
  };
}

// JSON-LD structured data
function generateJsonLd(locale: Locale) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: t({ bn: 'কাপ্তাই ইকো ভ্যালি', en: 'Kaptai Eco Valley' }),
    url: SITE.domain,
    telephone: SITE.phone_intl,
    email: SITE.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: t({ bn: 'কাপ্তাই ইকো ভ্যালি, লংগদু', en: 'Kaptai Eco Valley, Langadu' }),
      addressLocality: 'Rangamati',
      addressCountry: 'BD',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 22.6567,
      longitude: 92.1833,
    },
    priceRange: '৳1400-৳3500 per person',
    currenciesAccepted: 'BDT',
    paymentAccepted: 'Cash, bKash, Bank Transfer',
    hasMap: SITE.mapsUrl,
    description: t({
      bn: 'রাঙ্গামাটির লংগদুতে কাপ্তাই লেকের তীরে ১০০% সোলারে চলা ইকো রিসোর্ট।',
      en: 'A 100% solar-powered eco resort on Kaptai Lake in Langadu, Rangamati.',
    }),
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: t({ bn: '১০০% সোলার পাওয়ার', en: '100% Solar Power' }), value: true },
      { '@type': 'LocationFeatureSpecification', name: t({ bn: 'স্টারলিংক ওয়াইফাই', en: 'Starlink Wi-Fi' }), value: true },
      { '@type': 'LocationFeatureSpecification', name: t({ bn: 'লেক ভিউ', en: 'Lake View' }), value: true },
      { '@type': 'LocationFeatureSpecification', name: t({ bn: 'বোট পিক-আপ', en: 'Boat Pick-up' }), value: true },
      { '@type': 'LocationFeatureSpecification', name: t({ bn: 'খাবার অন্তর্ভুক্ত', en: 'Meals Included' }), value: true },
    ],
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={`${inter.variable} ${tiroBangla.variable} ${fraunces.variable} js`}>
      <head>
        {/* Pre-paint script: set html[lang] from cookie BEFORE paint to avoid flicker */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var cookie = document.cookie.match('(^|;)\\s*${LANG_COOKIE}=([^;]+)');
                  var lang = cookie ? cookie[2] : 'en';
                  if (lang === 'bn' || lang === 'en') {
                    document.documentElement.lang = lang;
                  }
                } catch (e) {
                  document.documentElement.lang = 'en';
                }
              })();
            `,
          }}
        />

        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(generateJsonLd(locale)) }}
        />

        {/* Favicon & Icons */}
        <link rel="icon" href="/img/favicon.png" sizes="any" />
        <link rel="apple-touch-icon" href="/img/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />

        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
      </head>
      <body className="font-body antialiased">
        {/* SVG Sprite for icons */}
        <svg xmlns="http://www.w3.org/2000/svg" style={{ display: 'none' }} aria-hidden="true">
          <symbol id="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="5"/>
            <line x1="12" y1="1" x2="12" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="23"/>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
            <line x1="1" y1="12" x2="3" y2="12"/>
            <line x1="21" y1="12" x2="23" y2="12"/>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </symbol>
          <symbol id="i-boat" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 20h20"/>
            <path d="M6 20V8a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v12"/>
            <path d="M12 8v12"/>
          </symbol>
          <symbol id="i-bus" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 6v6"/>
            <path d="M16 6v6"/>
            <path d="M2 12h20"/>
            <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6z"/>
            <circle cx="8" cy="16" r="1"/>
            <circle cx="16" cy="16" r="1"/>
            <path d="M6 19v2"/>
            <path d="M18 19v2"/>
          </symbol>
          <symbol id="i-utensils" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 2v7c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V2"/>
            <path d="M7 2v20"/>
            <path d="M17 2v20"/>
          </symbol>
          <symbol id="i-waves" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 13c3.5-2 7-2 10 0a10 10 0 0 1 0 10c0 2.8-2.2 5-5 5"/>
            <path d="M2 17c3.5-2 7-2 10 0a6 6 0 0 1 0 6c0 1.7-1.3 3-3 3"/>
          </symbol>
          <symbol id="i-home" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </symbol>
          <symbol id="i-tent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.5 21h17"/>
            <path d="M12 3l8 18"/>
            <path d="M12 3l-8 18"/>
          </symbol>
          <symbol id="i-wifi" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13a10 10 0 0 1 14 0"/>
            <path d="M8.5 16.5a5 5 0 0 1 7 0"/>
            <line x1="12" y1="20" x2="12.01" y2="20"/>
          </symbol>
          <symbol id="i-shield" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </symbol>
          <symbol id="i-bath" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 4h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>
            <path d="M8 6v12"/>
            <path d="M16 6v12"/>
          </symbol>
          <symbol id="i-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </symbol>
          <symbol id="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </symbol>
          <symbol id="i-id" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="2"/>
            <path d="M6 17h12"/>
            <path d="M10 5v4"/>
          </symbol>
          <symbol id="i-users" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </symbol>
          <symbol id="i-leaf" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 6.1 17 10.1 17 15.8"/>
            <path d="M12.5 11.5c.5-.5 1.5-.5 2 0"/>
          </symbol>
          <symbol id="i-ball" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
          </symbol>
          <symbol id="i-flame" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
          </symbol>
          <symbol id="i-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </symbol>
          <symbol id="i-map-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </symbol>
          <symbol id="i-phone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
          </symbol>
          <symbol id="i-mail" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2"/>
            <path d="M22 6L12 13L2 6"/>
          </symbol>
          <symbol id="i-facebook" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
          </symbol>
          <symbol id="i-youtube" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z"/>
            <path d="M10 15l5-3-5-3z"/>
          </symbol>
          <symbol id="i-instagram" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
          </symbol>
          <symbol id="i-whatsapp" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
          </symbol>
          <symbol id="i-play" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </symbol>
          <symbol id="i-zoom-in" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="11" y1="8" x2="11" y2="14"/>
            <line x1="8" y1="11" x2="14" y2="11"/>
          </symbol>
          <symbol id="i-chevron-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </symbol>
          <symbol id="i-chevron-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"/>
          </symbol>
          <symbol id="i-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </symbol>
          <symbol id="i-menu" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </symbol>
          <symbol id="i-arrow-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </symbol>
          <symbol id="i-layout-dashboard" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1"/>
            <rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/>
            <rect x="14" y="14" width="7" height="7" rx="1"/>
          </symbol>
          <symbol id="i-settings" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </symbol>
          <symbol id="i-file-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </symbol>
          <symbol id="i-calendar" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </symbol>
        </svg>

        <SessionProviderWrapper>{children}</SessionProviderWrapper>
      </body>
    </html>
  );
}