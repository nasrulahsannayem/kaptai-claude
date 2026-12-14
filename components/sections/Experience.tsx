'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { EXP_HEAD, EXPERIENCE, ECO_STRIP } from '@/lib/content';
import { ExperienceCard } from '@/components/ui/ExperienceCard';
import { EcoStrip } from '@/components/ui/EcoStrip';
import { Reveal, StaggeredReveal } from '@/components/ui/Reveal';

interface ExperienceSectionProps {
  locale: Locale;
}

export function ExperienceSection({ locale }: ExperienceSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <section id="experience" className="section section--dark" aria-labelledby="experience-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{EXP_HEAD.eyebrow.bn}</span>
              <span className="en" lang="en">{EXP_HEAD.eyebrow.en}</span>
            </p>
            <h2 id="experience-heading" className="title font-display">
              <span className="bn" lang="bn">{EXP_HEAD.title.bn}</span>
              <span className="en" lang="en">{EXP_HEAD.title.en}</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{EXP_HEAD.lead.bn}</span>
              <span className="en" lang="en">{EXP_HEAD.lead.en}</span>
            </p>
          </div>
        </Reveal>

        <StaggeredReveal baseDelay={200} staggerDelay={100}>
          <div className="exp-grid" role="list" aria-label={t({ bn: 'অনুভব ও এক্টিভিটি', en: 'Experiences & activities' })}>
            {EXPERIENCE.map((exp) => (
              <ExperienceCard key={exp.photo} experience={exp} locale={locale} />
            ))}
          </div>
        </StaggeredReveal>

        <Reveal delay={400}>
          <EcoStrip locale={locale} />
        </Reveal>
      </div>
    </section>
  );
}