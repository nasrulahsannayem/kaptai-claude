'use client';

import { useState } from 'react';
import { bi, type Bi, type Locale } from '@/lib/bilingual';
import { type StayType, type StayUnit } from '@/lib/content';
import { StayCard, StayFilterChips } from '@/components/ui/StayCard';
import { Reveal, StaggeredReveal } from '@/components/ui/Reveal';

interface StaysSectionProps {
  types: Record<string, StayType>;
  units: StayUnit[];
  filters: [string, Bi][];
  head: any;
  locale: Locale;
}

export function StaysSection({ types, units, filters, head, locale }: StaysSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredTypes = activeFilter === 'all'
    ? Object.entries(types)
    : Object.entries(types).filter(([_, type]) => type.cat === activeFilter);

  const handleFilterChange = (cat: string) => {
    setActiveFilter(cat);
  };

  return (
    <section id="stays" className="section section--mist" aria-labelledby="stays-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{head.eyebrow.bn}</span>
              <span className="en" lang="en">{head.eyebrow.en}</span>
            </p>
            <h2 id="stays-heading" className="title font-display">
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
          <StayFilterChips filters={filters} locale={locale} onFilterChange={handleFilterChange} />
        </Reveal>

        <StaggeredReveal baseDelay={300} staggerDelay={100} itemClassName="stay-card">
          <div className="stay-grid">
            {filteredTypes.map(([_, type]) => (
              <StayCard
                key={type.cat}
                type={type}
                units={units}
                locale={locale}
              />
            ))}
          </div>
        </StaggeredReveal>

        {filteredTypes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">
              <span className="bn" lang="bn">এই ক্যাটাগরিতে কোনো স্টে পাওয়া যায়নি।</span>
              <span className="en" lang="en">No stays found in this category.</span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}