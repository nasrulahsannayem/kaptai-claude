'use client';

import { useLang, type Bi } from '@/lib/bilingual';
import { SITE as SITE_SEED, FOOTER_EXPLORE, CTA as CTA_SEED } from '@/lib/content';
import type { SiteConfig } from '@/lib/db-content';
import Link from 'next/link';

interface FooterProps {
  site?: SiteConfig;
  cta?: Bi;
}

export function Footer({ site = SITE_SEED, cta = CTA_SEED }: FooterProps) {
  const { lang } = useLang();
  const t = (obj: { bn: string; en: string }) => obj[lang];
  const waHref = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
    lang === 'bn' ? site.wa_default_bn : site.wa_default_en
  )}`;
  const year = new Date().getFullYear();

  return (
    <>
      {/* CTA Band */}
      <section className="cta-band" aria-labelledby="cta-title">
        <div className="container">
          <div className="row">
            <div>
              <h2 id="cta-title" className="font-display">
                <span className="bn" lang="bn">{cta.bn}</span>
                <span className="en" lang="en">{cta.en}</span>
              </h2>
            </div>
            <div className="btns">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-wa"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.52 3.48A11.915 11.915 0 0012 0C5.373 0 .001 5.373.001 12c0 2.487.806 4.772 2.187 6.644l-1.643 6.644 6.644-1.643A11.916 11.916 0 0020.52 3.48zM12 20.25c3.297 0 6.112-1.13 8.314-3.026l-6.533-6.533a4.078 4.078 0 00-3.213 1.062l-2.011.692-.706 2.045a4.076 4.076 0 001.09 3.268l6.62 6.557A10.008 10.008 0 0012 20.25z"/>
                </svg>
                <span className="bn" lang="bn">হোয়াটসঅ্যাপে বুক করুন</span>
                <span className="en" lang="en">Book on WhatsApp</span>
              </a>
              <a
                href={`tel:${site.phone_intl}`}
                className="btn btn-line"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                </svg>
                <span className="bn" lang="bn">কল করুন</span>
                <span className="en" lang="en">Call us</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Site Footer */}
      <footer className="site-footer" role="contentinfo">
        <div className="container">
          <div className="foot-grid">
            {/* Brand */}
            <div className="foot-brand-col">
              <div className="foot-brand">
                <img
                  src="/img/logo.png"
                  alt=""
                  width={48}
                  height={48}
                  className="rounded-full object-cover"
                />
                <div>
                  <b>
                    <span className="bn" lang="bn">{site.name_bn}</span>
                    <span className="en" lang="en">{site.name_en}</span>
                  </b>
                  <small>
                    <span className="bn" lang="bn">{site.location_bn}</span>
                    <span className="en" lang="en">{site.location_en}</span>
                  </small>
                </div>
              </div>
              <address className="not-italic text-sm mt-4">
                <p><span className="bn" lang="bn">{site.address_bn}</span><span className="en" lang="en">{site.address_en}</span></p>
                <p>
                  <a href={`tel:${site.phone_intl}`} className="hover:underline">{site.phone_display}</a>
                  <br />
                  <a href={`mailto:${site.email}`} className="hover:underline">{site.email}</a>
                </p>
              </address>
              <div className="socials" role="list" aria-label={t({ bn: 'সোশ্যাল মিডিয়া', en: 'Social media' })}>
                <a href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </a>
                <a href={waHref} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.52 3.48A11.915 11.915 0 0012 0C5.373 0 .001 5.373.001 12c0 2.487.806 4.772 2.187 6.644l-1.643 6.644 6.644-1.643A11.916 11.916 0 0020.52 3.48zM12 20.25c3.297 0 6.112-1.13 8.314-3.026l-6.533-6.533a4.078 4.078 0 00-3.213 1.062l-2.011.692-.706 2.045a4.076 4.076 0 001.09 3.268l6.62 6.557A10.008 10.008 0 0012 20.25z"/></svg>
                </a>
              </div>
            </div>

            {/* Explore */}
            <nav aria-label={t({ bn: 'এক্সপ্লোর করুন', en: 'Explore' })}>
              <h4>{t({ bn: 'এক্সপ্লোর করুন', en: 'Explore' })}</h4>
              <ul role="list" className="list-none p-0 m-0">
                {FOOTER_EXPLORE.map((item) => (
                  <li key={item.href}>
                    <Link href={`/${item.href}`} className="flex items-start gap-2">
                      <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                      </svg>
                      <span>
                        <span className="bn" lang="bn">{item.bi.bn}</span>
                        <span className="en" lang="en">{item.bi.en}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Contact */}
            <div>
              <h4>{t({ bn: 'যোগাযোগ', en: 'Contact' })}</h4>
              <ul role="list" className="space-y-3 list-none p-0 m-0">
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                  <a href={`tel:${site.phone_intl}`}>{site.phone_display}</a>
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>
                  <span><span className="bn" lang="bn">{site.address_bn}</span><span className="en" lang="en">{site.address_en}</span></span>
                </li>
              </ul>
            </div>

            {/* Hours */}
            <div>
              <h4>{t({ bn: 'ফোন লাইন', en: 'Phone Hours' })}</h4>
              <ul role="list" className="space-y-2 list-none p-0 m-0">
                <li className="flex justify-between gap-4">
                  <span className="text-emerald-600"><span className="bn" lang="bn">সকাল ১০টা</span><span className="en" lang="en">10 AM</span></span>
                  <span><span className="bn" lang="bn">রাত ১০টা</span><span className="en" lang="en">10 PM</span></span>
                </li>
                <li className="flex justify-between gap-4">
                  <span className="text-emerald-600"><span className="bn" lang="bn">হোয়াটসঅ্যাপ</span><span className="en" lang="en">WhatsApp</span></span>
                  <span><span className="bn" lang="bn">২৪/৭</span><span className="en" lang="en">24/7</span></span>
                </li>
                <li className="flex justify-between gap-4">
                  <span className="text-emerald-600"><span className="bn" lang="bn">চেক-ইন</span><span className="en" lang="en">Check-in</span></span>
                  <span><span className="bn" lang="bn">সকাল ১১টা</span><span className="en" lang="en">11 AM</span></span>
                </li>
                <li className="flex justify-between gap-4">
                  <span className="text-emerald-600"><span className="bn" lang="bn">চেক-আউট</span><span className="en" lang="en">Check-out</span></span>
                  <span><span className="bn" lang="bn">সকাল ১০টা</span><span className="en" lang="en">10 AM</span></span>
                </li>
              </ul>
            </div>
          </div>

          {/* Legal */}
          <div className="legal">
            <p className="bn" lang="bn">© {year} {site.name_bn}। সর্বস্বত্ব সংরক্ষিত।</p>
            <p className="en" lang="en">© {year} {site.name_en}. All rights reserved.</p>
            <div className="flex flex-wrap gap-4">
              <Link href="/#faq" className="hover:underline">
                <span className="bn" lang="bn">নিয়ম ও নীতিমালা</span>
                <span className="en" lang="en">Rules & Policies</span>
              </Link>
              <Link href="/#book" className="hover:underline">
                <span className="bn" lang="bn">বুকিং সহায়তা</span>
                <span className="en" lang="en">Booking Support</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* FAB - Floating Action Buttons */}
      <div className="fab" aria-label={t({ bn: 'দ্রুত যোগাযোগ', en: 'Quick contact' })}>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="wa"
          aria-label="WhatsApp"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M20.52 3.48A11.915 11.915 0 0012 0C5.373 0 .001 5.373.001 12c0 2.487.806 4.772 2.187 6.644l-1.643 6.644 6.644-1.643A11.916 11.916 0 0020.52 3.48zM12 20.25c3.297 0 6.112-1.13 8.314-3.026l-6.533-6.533a4.078 4.078 0 00-3.213 1.062l-2.011.692-.706 2.045a4.076 4.076 0 001.09 3.268l6.62 6.557A10.008 10.008 0 0012 20.25z"/></svg>
        </a>
        <a
          href={`tel:${site.phone_intl}`}
          className="tel"
          aria-label="Call us"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
        </a>
      </div>
    </>
  );
}