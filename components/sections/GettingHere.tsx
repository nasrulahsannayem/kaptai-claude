'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { REACH, SITE } from '@/lib/content';
import { RouteCard } from '@/components/ui/RouteCard';
import { Reveal } from '@/components/ui/Reveal';

interface GettingHereSectionProps {
  locale: Locale;
}

export function GettingHereSection({ locale }: GettingHereSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <section id="reach" className="section section--mist" aria-labelledby="reach-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{REACH.head.eyebrow.bn}</span>
              <span className="en" lang="en">{REACH.head.eyebrow.en}</span>
            </p>
            <h2 id="reach-heading" className="title font-display">
              <span className="bn" lang="bn">{REACH.head.title.bn}</span>
              <span className="en" lang="en">{REACH.head.title.en}</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{REACH.head.lead.bn}</span>
              <span className="en" lang="en">{REACH.head.lead.en}</span>
            </p>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <div className="reach">
            {/* Route Poster */}
            <div className="route-poster-wrapper">
              <img
                src="/img/route-map.jpg"
                alt={t({ bn: 'রুট ম্যাপ', en: 'Route map' })}
                loading="lazy"
                width="800"
                height="1000"
              />
              <div className="zoomtag">
                <svg className="i" aria-hidden="true"><use href="#i-zoom-in"/></svg>
                <span className="bn" lang="bn">বড় দেখুন</span>
                <span className="en" lang="en">Zoom to view</span>
              </div>
            </div>

            {/* Route Cards */}
            <div>
              <RouteCard route={REACH.route1} locale={locale} />
              <RouteCard route={REACH.route2} locale={locale} />
            </div>
          </div>
        </Reveal>

        <Reveal delay={400}>
          {/* Callout */}
          <div className="callout" role="note" aria-label={t({ bn: 'গুরুত্বপূর্ণ নির্দেশনা', en: 'Important notice' })}>
            <svg className="i" aria-hidden="true"><use href="#i-map-pin"/></svg>
            <p>
              <span className="bn" lang="bn">{REACH.callout.bn} <a href="tel:{SITE.phone_intl}" className="underline">{SITE.phone_display}</a></span>
              <span className="en" lang="en">{REACH.callout.en} <a href="tel:{SITE.phone_intl}" className="underline">{SITE.phone_display}</a></span>
            </p>
          </div>
        </Reveal>

        <Reveal delay={500}>
          {/* Google Maps Embed */}
          <div style={{ aspectRatio: '16/9' }}>
            <iframe
              title={t({ bn: 'কাপ্তাই ইকো ভ্যালি মানচিত্র', en: 'Kaptai Eco Valley map' })}
              src={SITE.mapsUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              style={{ width: '100%', height: '100%', border: 0, borderRadius: '20px' }}
              allowFullScreen
            ></iframe>
          </div>
        </Reveal>
      </div>
    </section>
  );
}