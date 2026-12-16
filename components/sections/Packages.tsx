'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { PACKAGE_HEAD, POSTERS } from '@/lib/content';
import { Reveal, StaggeredReveal } from '@/components/ui/Reveal';

interface PackagesSectionProps {
  locale: Locale;
}

export function PackagesSection({ locale }: PackagesSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <section id="packages" className="section" aria-labelledby="packages-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{PACKAGE_HEAD.eyebrow.bn}</span>
              <span className="en" lang="en">{PACKAGE_HEAD.eyebrow.en}</span>
            </p>
            <h2 id="packages-heading" className="title font-display">
              <span className="bn" lang="bn">{PACKAGE_HEAD.title.bn}</span>
              <span className="en" lang="en">{PACKAGE_HEAD.title.en}</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{PACKAGE_HEAD.lead.bn}</span>
              <span className="en" lang="en">{PACKAGE_HEAD.lead.en}</span>
            </p>
          </div>
        </Reveal>

        <StaggeredReveal baseDelay={200} staggerDelay={100}>
          <div className="rail-wrap">
            <div className="rail" role="list" aria-label={t({ bn: 'প্যাকেজ কার্ড', en: 'Package cards' })}>
              {POSTERS.map((poster) => (
                <article key={poster.slug} className="poster reveal" role="listitem">
                  <img
                    src={`/img/packages/${poster.slug}.jpg`}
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
                </article>
              ))}
            </div>
            <div className="rail-ctrl" aria-label={t({ bn: 'কэрাসেল নেভিগেশন', en: 'Carousel navigation' })}>
              <button className="round" aria-label={t({ bn: 'পূর্বের', en: 'Previous' })}><svg className="i"><use href="#i-chevron-left"/></svg></button>
              <button className="round" aria-label={t({ bn: 'পরবর্তী', en: 'Next' })}><svg className="i"><use href="#i-chevron-right"/></svg></button>
            </div>
          </div>
        </StaggeredReveal>

        <Reveal delay={400}>
          <p className="hint">
            <svg className="i" aria-hidden="true"><use href="#i-zoom-in"/></svg>
            <span className="bn" lang="bn">কার্ডে ক্লিক করলে বড় হয়ে দেখতে পাবেন</span>
            <span className="en" lang="en">Click a card to view full-size</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}