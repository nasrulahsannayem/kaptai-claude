'use client';

import { useState } from 'react';
import { type Locale } from '@/lib/bilingual';
import { REACH, SITE } from '@/lib/content';
import { RouteCard } from '@/components/ui/RouteCard';
import { Reveal } from '@/components/ui/Reveal';
import { Lightbox } from '@/components/ui/Lightbox';

interface GettingHereSectionProps {
  locale: Locale;
}

export function GettingHereSection({ locale }: GettingHereSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [mapOpen, setMapOpen] = useState(false);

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
            <button
              type="button"
              className="route-poster"
              onClick={() => setMapOpen(true)}
              aria-label={t({ bn: 'রুট ম্যাপ বড় করে দেখুন', en: 'Open route map full-size' })}
            >
              <img
                src="/img/packages/route-thumb.jpg"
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
            </button>

            {/* Route Cards */}
            <div>
              <RouteCard route={REACH.route1} locale={locale} />
              <RouteCard route={REACH.route2} locale={locale} />
            </div>
          </div>
        </Reveal>

        <Reveal delay={400}>
          {/* Callout */}
          <div className="callout mt-6" role="note" aria-label={t({ bn: 'গুরুত্বপূর্ণ নির্দেশনা', en: 'Important notice' })}>
            <svg className="i" aria-hidden="true"><use href="#i-map-pin"/></svg>
            <p className="mb-0">
              <span className="bn" lang="bn">{REACH.callout.bn}</span>
              <span className="en" lang="en">{REACH.callout.en}</span>
              <a href={`tel:${SITE.phone_intl}`} className="underline font-semibold">{SITE.phone_display}</a>
            </p>
          </div>
        </Reveal>

        <Reveal delay={500}>
          {/* Map Link Card */}
          <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm border border-black/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="font-display text-xl text-[var(--ink)]">
                <span className="bn" lang="bn">গুগল ম্যাপে অবস্থান দেখুন</span>
                <span className="en" lang="en">Find us on Google Maps</span>
              </h3>
              <p className="text-sm text-[var(--muted)] mt-1 mb-0">
                <span className="bn" lang="bn">{SITE.address_bn}</span>
                <span className="en" lang="en">{SITE.address_en}</span>
              </p>
            </div>
            <a
              href={SITE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-line btn-sm"
            >
              <svg className="i" aria-hidden="true"><use href="#i-map-pin"/></svg>
              <span className="bn" lang="bn">ম্যাপ খুলুন</span>
              <span className="en" lang="en">Open map</span>
            </a>
          </div>
        </Reveal>
      </div>

      <Lightbox
        isOpen={mapOpen}
        onClose={() => setMapOpen(false)}
        images={[
          {
            src: '/img/packages/route.jpg',
            alt: t({ bn: 'রুট ম্যাপ', en: 'Route map' }),
            caption: { bn: 'যাতায়াত রুট ম্যাপ', en: 'Route map' },
          },
        ]}
        initialIndex={0}
        locale={locale}
      />
    </section>
  );
}