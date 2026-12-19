'use client';

import type { Locale } from '@/lib/bilingual';
import { FOOD_SUB as FOOD_SUB_SEED, MEALS as MEALS_SEED, type Meal } from '@/lib/content';
import { MealCard } from '@/components/ui/MealCard';
import { Reveal, StaggeredReveal } from '@/components/ui/Reveal';

interface MealsSectionProps {
  locale: Locale;
  meals?: Meal[];
  head?: typeof FOOD_SUB_SEED;
}

export function MealsSection({ locale, meals = MEALS_SEED, head = FOOD_SUB_SEED }: MealsSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <section id="food" className="section section--mist" aria-labelledby="meals-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{head.h.bn}</span>
              <span className="en" lang="en">{head.h.en}</span>
            </p>
            <h2 id="meals-heading" className="title font-display">
              <span className="bn" lang="bn">খাবার</span>
              <span className="en" lang="en">Food</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{head.lead.bn}</span>
              <span className="en" lang="en">{head.lead.en}</span>
            </p>
          </div>
        </Reveal>

        <StaggeredReveal baseDelay={200} staggerDelay={100}>
          <div className="meals" role="list" aria-label={t({ bn: 'খাবার চার্ট', en: 'Meal chart' })}>
            {meals.map((meal, idx) => (
              <MealCard key={`${meal.title.en}-${idx}`} meal={meal} locale={locale} />
            ))}
          </div>
        </StaggeredReveal>
      </div>
    </section>
  );
}