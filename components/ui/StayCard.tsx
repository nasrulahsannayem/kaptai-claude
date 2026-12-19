'use client';

import { useState } from 'react';
import { type Bi, type Locale } from '@/lib/bilingual';
import { type StayType, type StayUnit } from '@/lib/content';
import Link from 'next/link';

interface StayCardProps {
  slug: string;
  type: StayType;
  units?: StayUnit[];
  locale: Locale;
}

export function StayCard({ slug, type, units = [], locale }: StayCardProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  // Match units by unique stay slug (e.g. "twin", "premium", "cottage")
  const typeUnits = units.filter((u) => u.type === slug);
  const firstUnit = typeUnits[0];
  const rawPhoto = firstUnit?.photos[0];
  const thumbSrc = rawPhoto
    ? rawPhoto.startsWith('http://') || rawPhoto.startsWith('https://') || rawPhoto.startsWith('/')
      ? rawPhoto
      : `/img/stays/${firstUnit.slug}/01-${rawPhoto}.jpg`
    : null;

  return (
    <article className="stay-card reveal in">
      <Link
        href={`/stays/${slug}`}
        className="flex flex-col flex-1 no-underline"
        aria-label={t({ bn: `${type.badge.bn} বিস্তারিত`, en: `${type.badge.en} details` })}
      >
        {/* Photo */}
        <div className="ph" aria-hidden="true">
          {thumbSrc && (
            <img
              src={thumbSrc}
              alt=""
              loading="lazy"
              width="400"
              height="300"
            />
          )}
          <div className="badge">
            <span className="bn" lang="bn">{type.badge.bn}</span>
            <span className="en" lang="en">{type.badge.en}</span>
          </div>
          <div className="price-tag">
            <span className="bn" lang="bn">৳{type.price.amt.toLocaleString()} <small>{type.price.unit.bn}</small></span>
            <span className="en" lang="en">৳{type.price.amt.toLocaleString()} <small>{type.price.unit.en}</small></span>
          </div>
        </div>

        {/* Content */}
        <div className="body">
          <h3 className="font-display">
            <span className="bn" lang="bn">{type.badge.bn}</span>
            <span className="en" lang="en">{type.badge.en}</span>
          </h3>

          <p className="tag">
            <span className="bn" lang="bn">{type.tagline.bn}</span>
            <span className="en" lang="en">{type.tagline.en}</span>
          </p>

          <div className="meta">
            <span>
              <svg className="i" aria-hidden="true"><use href="#i-users"/></svg>
              <span className="bn" lang="bn">{type.cap.bn}</span>
              <span className="en" lang="en">{type.cap.en}</span>
            </span>
            {type.attached && (
              <span>
                <svg className="i" aria-hidden="true"><use href="#i-bath"/></svg>
                <span className="bn" lang="bn">অ্যাটাস্ট ওয়াশরুম</span>
                <span className="en" lang="en">Attached washroom</span>
              </span>
            )}
            {type.power && (
              <span>
                <svg className="i" aria-hidden="true"><use href="#i-sun"/></svg>
                <span className="bn" lang="bn">{type.power.bn}</span>
                <span className="en" lang="en">{type.power.en}</span>
              </span>
            )}
            <span>
              <svg className="i" aria-hidden="true"><use href="#i-wifi"/></svg>
              <span className="bn" lang="bn">ওয়াইফাই</span>
              <span className="en" lang="en">Wi-Fi</span>
            </span>
          </div>

          <p className="go">
            <span className="bn" lang="bn">বিস্তারিত</span>
            <span className="en" lang="en">Details</span>
            <svg className="i" aria-hidden="true"><use href="#i-chevron-right"/></svg>
          </p>
        </div>
      </Link>
    </article>
  );
}

// Stay filter chips component
export function StayFilterChips({
  filters,
  locale,
  onFilterChange,
}: {
  filters: [string, Bi][];
  locale: Locale;
  onFilterChange: (cat: string) => void;
}) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [activeFilter, setActiveFilter] = useState('all');

  const handleFilterClick = (cat: string) => {
    setActiveFilter(cat);
    onFilterChange(cat);
  };

  return (
    <div className="chips" role="tablist" aria-label={t({ bn: 'থাকার ধরন ফিল্টার', en: 'Filter stay types' })}>
      {filters.map(([cat, label]) => (
        <button
          key={cat}
          type="button"
          onClick={() => handleFilterClick(cat)}
          className="chip"
          aria-pressed={activeFilter === cat}
          role="tab"
          aria-selected={activeFilter === cat}
        >
          <span className="bn" lang="bn">{label.bn}</span>
          <span className="en" lang="en">{label.en}</span>
        </button>
      ))}
    </div>
  );
}