'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { FOOD_SUB, MEALS } from '@/lib/content';
import { MealCard } from '@/components/ui/MealCard';
import { Reveal, StaggeredReveal } from '@/components/ui/Reveal';

interface MealsSectionProps {
  locale: Locale;
}

export function MealsSection({ locale }: MealsSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <section id="food" className="section section--mist" aria-labelledby="meals-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{FOOD_SUB.h.bn}</span>
              <span className="en" lang="en">{FOOD_SUB.h.en}</span>
            </p>
            <h2 id="meals-heading" className="title font-display">
              <span className="bn" lang="bn">খাবার</span>
              <span className="en" lang="en">Food</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{FOOD_SUB.lead.bn}</span>
              <span className="en" lang="en">{FOOD_SUB.lead.en}</span>
            </p>
          </div>
        </Reveal>

        <StaggeredReveal baseDelay={200} staggerDelay={100}>
          <div className="meals" role="list" aria-label={t({ bn: 'খাবার চার্ট', en: 'Meal chart' })}>
            {MEALS.map((meal) => (
              <MealCard key={meal.title.bn} meal={meal} locale={locale} />
            ))}
          </div>
        </StaggeredReveal>
      </div>
    </section>
  );
}