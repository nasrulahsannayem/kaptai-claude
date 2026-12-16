'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { TeamCard, TeamGrid } from '@/components/ui/TeamCard';
import { Reveal } from '@/components/ui/Reveal';

interface TeamSectionProps {
  teamMembers: { name: string; role: string; phone: string; image: string }[];
  head?: any;
  locale: Locale;
}

export function TeamSection({ teamMembers, head, locale }: TeamSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <section id="team" className="section section--mist" aria-labelledby="team-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{head.eyebrow.bn}</span>
              <span className="en" lang="en">{head.eyebrow.en}</span>
            </p>
            <h2 id="team-heading" className="title font-display">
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
          <TeamGrid members={teamMembers} locale={locale} />
        </Reveal>
      </div>
    </section>
  );
}