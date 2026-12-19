'use client';

import { useRef, useState } from 'react';
import { type Locale } from '@/lib/bilingual';
import { PACKAGE_HEAD as PACKAGE_HEAD_SEED, POSTERS as POSTERS_SEED } from '@/lib/content';
import type { PosterItem } from '@/lib/db-content';
import { Reveal } from '@/components/ui/Reveal';
import { Lightbox } from '@/components/ui/Lightbox';

interface PackagesSectionProps {
  locale: Locale;
  posters?: PosterItem[];
  head?: typeof PACKAGE_HEAD_SEED;
}

export function PackagesSection({
  locale,
  posters = POSTERS_SEED,
  head = PACKAGE_HEAD_SEED,
}: PackagesSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const railRef = useRef<HTMLDivElement>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const posterImages = posters.map((poster) => ({
    src: `/img/packages/${poster.slug}.jpg`,
    alt: t(poster.title),
    caption: poster.title,
  }));

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 340), behavior: 'smooth' });
  };

  return (
    <section id="packages" className="section" aria-labelledby="packages-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{head.eyebrow.bn}</span>
              <span className="en" lang="en">{head.eyebrow.en}</span>
            </p>
            <h2 id="packages-heading" className="title font-display">
              <span className="bn" lang="bn">{head.title.bn}</span>
              <span className="en" lang="en">{head.title.en}</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{head.lead.bn}</span>
              <span className="en" lang="en">{head.lead.en}</span>
            </p>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <div className="rail-wrap">
            <div
              ref={railRef}
              className="rail"
              role="list"
              aria-label={t({ bn: 'প্যাকেজ কার্ড', en: 'Package cards' })}
            >
              {posters.map((poster, i) => (
                <button
                  key={poster.slug}
                  type="button"
                  className="poster"
                  role="listitem"
                  onClick={() => {
                    setLightboxIndex(i);
                    setLightboxOpen(true);
                  }}
                  aria-label={t({ bn: `${poster.title.bn} বড় করে দেখুন`, en: `View ${poster.title.en} full-size` })}
                >
                  <img
                    src={`/img/packages/${poster.slug}-thumb.jpg`}
                    alt={t(poster.title)}
                    loading="lazy"
                    width="400"
                    height="566"
                  />
                  <div className="cap">
                    <span className="font-display">
                      <span className="bn" lang="bn">{poster.title.bn}</span>
                      <span className="en" lang="en">{poster.title.en}</span>
                    </span>
                    <svg className="i" aria-hidden="true"><use href="#i-zoom-in"/></svg>
                  </div>
                </button>
              ))}
            </div>
            <div className="rail-ctrl" aria-label={t({ bn: 'ক্যারোসেল নেভিগেশন', en: 'Carousel navigation' })}>
              <button
                type="button"
                className="round"
                onClick={() => scrollRail(-1)}
                aria-label={t({ bn: 'পূর্বের', en: 'Previous' })}
              >
                <svg className="i" aria-hidden="true"><use href="#i-chevron-left"/></svg>
              </button>
              <button
                type="button"
                className="round"
                onClick={() => scrollRail(1)}
                aria-label={t({ bn: 'পরবর্তী', en: 'Next' })}
              >
                <svg className="i" aria-hidden="true"><use href="#i-chevron-right"/></svg>
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal delay={400}>
          <p className="hint">
            <svg className="i" aria-hidden="true"><use href="#i-zoom-in"/></svg>
            <span className="bn" lang="bn">কার্ডে ক্লিক করলে বড় হয়ে দেখতে পাবেন</span>
            <span className="en" lang="en">Click a card to view full-size</span>
          </p>
        </Reveal>
      </div>

      <Lightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={posterImages}
        initialIndex={lightboxIndex}
        locale={locale}
      />
    </section>
  );
}