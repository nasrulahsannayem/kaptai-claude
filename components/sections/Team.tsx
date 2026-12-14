'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { TEAM_HEAD } from '@/lib/content';
import { TeamCard } from '@/components/ui/TeamCard';
import { Reveal } from '@/components/ui/Reveal';

interface TeamSectionProps {
  teamMembers: { name: string; role: string; phone: string; image: string }[];
  locale: Locale;
}

export function TeamSection({ teamMembers, locale }: TeamSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <section id="team" className="section section--mist" aria-labelledby="team-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{TEAM_HEAD.eyebrow.bn}</span>
              <span className="en" lang="en">{TEAM_HEAD.eyebrow.en}</span>
            </p>
            <h2 id="team-heading" className="title font-display">
              <span className="bn" lang="bn">{TEAM_HEAD.title.bn}</span>
              <span className="en" lang="en">{TEAM_HEAD.title.en}</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{TEAM_HEAD.lead.bn}</span>
              <span className="en" lang="en">{TEAM_HEAD.lead.en}</span>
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