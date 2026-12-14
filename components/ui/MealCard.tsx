'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { type Meal } from '@/lib/content';

interface MealCardProps {
  meal: Meal;
  locale: Locale;
}

export function MealCard({ meal, locale }: MealCardProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <article className="meal reveal">
      <div className="time">
        <svg className="i" aria-hidden="true"><use href="#i-clock"/></svg>
        <span>
          <span className="bn" lang="bn">{meal.time.bn}</span>
          <span className="en" lang="en">{meal.time.en}</span>
        </span>
      </div>
      <h3 className="font-display">
        <span className="bn" lang="bn">{meal.title.bn}</span>
        <span className="en" lang="en">{meal.title.en}</span>
      </h3>
      <p>
        <span className="bn" lang="bn">{meal.menu.bn}</span>
        <span className="en" lang="en">{meal.menu.en}</span>
      </p>
    </article>
  );
}