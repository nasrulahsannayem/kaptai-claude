'use client';

import type { Bi, Locale } from '@/lib/bilingual';
import { EXP_HEAD as EXP_HEAD_SEED, EXPERIENCE as EXPERIENCE_SEED, ECO_STRIP as ECO_STRIP_SEED, type Experience } from '@/lib/content';
import { ExperienceCard } from '@/components/ui/ExperienceCard';
import { EcoStrip } from '@/components/ui/EcoStrip';
import { Reveal, StaggeredReveal } from '@/components/ui/Reveal';

interface ExperienceSectionProps {
  locale: Locale;
  experiences?: Experience[];
  ecoStrip?: { icon: string; text: Bi }[];
  head?: typeof EXP_HEAD_SEED;
}

export function ExperienceSection({
  locale,
  experiences = EXPERIENCE_SEED,
  ecoStrip = ECO_STRIP_SEED,
  head = EXP_HEAD_SEED,
}: ExperienceSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <section id="experience" className="section section--dark" aria-labelledby="experience-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{head.eyebrow.bn}</span>
              <span className="en" lang="en">{head.eyebrow.en}</span>
            </p>
            <h2 id="experience-heading" className="title font-display">
              <span className="bn" lang="bn">{head.title.bn}</span>
              <span className="en" lang="en">{head.title.en}</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{head.lead.bn}</span>
              <span className="en" lang="en">{head.lead.en}</span>
            </p>
          </div>
        </Reveal>

        <StaggeredReveal baseDelay={200} staggerDelay={100}>
          <div className="exp-grid" role="list" aria-label={t({ bn: 'অনুভব ও এক্টিভিটি', en: 'Experiences & activities' })}>
            {experiences.map((exp, idx) => (
              <ExperienceCard key={`${exp.photo}-${idx}`} experience={exp} locale={locale} />
            ))}
          </div>
        </StaggeredReveal>

        <Reveal delay={400}>
          <EcoStrip locale={locale} items={ecoStrip} />
        </Reveal>
      </div>
    </section>
  );
}