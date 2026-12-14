'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { type Experience } from '@/lib/content';

interface ExperienceCardProps {
  experience: Experience;
  locale: Locale;
}

export function ExperienceCard({ experience, locale }: ExperienceCardProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <article className="exp reveal">
      <div className="ph" aria-hidden="true">
        <img
          src={`/img/experience/${experience.photo}.jpg`}
          alt=""
          loading="lazy"
          width="400"
          height="250"
        />
      </div>
      <div className="tx">
        <h3 className="flex items-center gap-2 font-display">
          <svg className="i text-emerald-600" aria-hidden="true"><use href={`#i-${experience.icon}`} /></svg>
          <span className="bn" lang="bn">{experience.title.bn}</span>
          <span className="en" lang="en">{experience.title.en}</span>
        </h3>
        <p>
          <span className="bn" lang="bn">{experience.text.bn}</span>
          <span className="en" lang="en">{experience.text.en}</span>
        </p>
      </div>
    </article>
  );
}