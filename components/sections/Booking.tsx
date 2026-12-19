'use client';

import type { Locale } from '@/lib/bilingual';
import { BOOKING as BOOKING_SEED, SITE as SITE_SEED, TYPES as TYPES_SEED, type StayType } from '@/lib/content';
import type { SiteConfig } from '@/lib/db-content';
import { BookingForm } from '@/components/ui/BookingForm';
import { Reveal } from '@/components/ui/Reveal';

interface BookingSectionProps {
  locale: Locale;
  booking?: typeof BOOKING_SEED;
  site?: SiteConfig;
  stays?: Record<string, StayType>;
}

export function BookingSection({
  locale,
  booking = BOOKING_SEED,
  site = SITE_SEED,
  stays = TYPES_SEED,
}: BookingSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <section id="book" className="section book" aria-labelledby="booking-heading">
      <div className="container">
        <div className="book-grid">
          {/* Left: Steps & Rules */}
          <div>
            <Reveal>
              <div className="section-head">
                <p className="eyebrow">
                  <span className="bn" lang="bn">{booking.head.eyebrow.bn}</span>
                  <span className="en" lang="en">{booking.head.eyebrow.en}</span>
                </p>
                <h2 id="booking-heading" className="title font-display">
                  <span className="bn" lang="bn">{booking.head.title.bn}</span>
                  <span className="en" lang="en">{booking.head.title.en}</span>
                </h2>
                <p className="lead">
                  <span className="bn" lang="bn">{booking.head.lead.bn}</span>
                  <span className="en" lang="en">{booking.head.lead.en}</span>
                </p>
              </div>
            </Reveal>

            <Reveal delay={200}>
              <ol className="steps" role="list" aria-label={t({ bn: 'বুকিং প্রক্রিয়া', en: 'Booking process' })}>
                {booking.steps.map((step, index) => (
                  <li key={index}>
                    <b><span className="bn" lang="bn">{step.t.bn}</span><span className="en" lang="en">{step.t.en}</span></b>
                    <span className="d">
                      <span className="bn" lang="bn">{step.d.bn}</span>
                      <span className="en" lang="en">{step.d.en}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={300}>
              <ul className="rules" role="list" aria-label={t({ bn: 'গুরুত্বপূর্ণ নিয়ম', en: 'Important rules' })}>
                {booking.rules.map((rule, index) => (
                  <li key={index}>
                    <svg className="i" aria-hidden="true"><use href={`#i-${rule.icon}`} /></svg>
                    <span>
                      <span className="bn" lang="bn">{rule.t.bn}</span>
                      <span className="en" lang="en">{rule.t.en}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* Right: Contact Card & Form */}
          <div>
            <Reveal delay={100}>
              <div className="contact-card">
                <h3 className="font-display">
                  <span className="bn" lang="bn">{booking.contact.title.bn}</span>
                  <span className="en" lang="en">{booking.contact.title.en}</span>
                </h3>
                <dl className="hours" role="list">
                  {booking.contact.hours.map((hour, index) => (
                    <div key={index} className="flex justify-between gap-4">
                      <dt><span className="bn" lang="bn">{hour.dt.bn}</span><span className="en" lang="en">{hour.dt.en}</span></dt>
                      <dd><span className="bn" lang="bn">{hour.dd.bn}</span><span className="en" lang="en">{hour.dd.en}</span></dd>
                    </div>
                  ))}
                </dl>
                <div className="btns">
                  <a
                    href={`https://wa.me/${site.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-wa btn-block"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20.52 3.48A11.915 11.915 0 0012 0C5.373 0 .001 5.373.001 12c0 2.487.806 4.772 2.187 6.644l-1.643 6.644 6.644-1.643A11.916 11.916 0 0020.52 3.48zM12 20.25c3.297 0 6.112-1.13 8.314-3.026l-6.533-6.533a4.078 4.078 0 00-3.213 1.062l-2.011.692-.706 2.045a4.076 4.076 0 001.09 3.268l6.62 6.557A10.008 10.008 0 0012 20.25z"/>
                    </svg>
                    <span className="bn" lang="bn">হোয়াটসঅ্যাপে বুক করুন</span>
                    <span className="en" lang="en">Book on WhatsApp</span>
                  </a>
                  <a
                    href={`tel:${site.phone_intl}`}
                    className="btn btn-primary btn-block"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                    </svg>
                    <span className="bn" lang="bn">এখনই কল করুন</span>
                    <span className="en" lang="en">Call now</span>
                  </a>
                </div>
              </div>
            </Reveal>

            <Reveal delay={200}>
              <BookingForm locale={locale} stays={stays} site={site} />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}