'use client';

import { useState } from 'react';
import { bi, type Bi, type Locale } from '@/lib/bilingual';
import { type Faq } from '@/lib/content';

interface FaqAccordionProps {
  faqs: Faq[];
  locale: Locale;
}

export function FaqAccordion({ faqs, locale }: FaqAccordionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  const toggleFaq = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="faq-list" role="list" aria-label={t({ bn: 'প্রশ্নোত্তর', en: 'Frequently asked questions' })}>
      {faqs.map((faq) => (
        <details
          key={faq.id}
          className="faq-item"
          open={openIds.has(faq.id)}
          onToggle={() => toggleFaq(faq.id)}
        >
          <summary className="flex items-center justify-between gap-4 p-4 bg-white border border-gray-200 rounded-lg cursor-pointer list-none">
            <span className="font-medium text-gray-900">
              <span className="bn" lang="bn">{faq.q.bn}</span>
              <span className="en" lang="en">{faq.q.en}</span>
            </span>
            <svg
              className={`i transition-transform ${openIds.has(faq.id) ? 'rotate-45' : ''}`}
              aria-hidden="true"
            >
              <use href="#i-chevron-right" />
            </svg>
          </summary>
          <div className="p-4 pt-0 text-gray-700">
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: t(faq.a) }}
            />
          </div>
        </details>
      ))}
    </div>
  );
}

// FAQ Categories filter
export function FaqCategoryFilter({ categories, locale, onCategoryChange }: { categories: [string, Bi][]; locale: Locale; onCategoryChange: (cat: string) => void }) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [activeCategory, setActiveCategory] = useState('all');

  const handleCategoryClick = (cat: string) => {
    setActiveCategory(cat);
    onCategoryChange(cat);
  };

  return (
    <div className="chips" role="group" aria-label={t({ bn: 'প্রশ্ন ক্যাটাগরি', en: 'Question categories' })}>
      <button
        onClick={() => handleCategoryClick('all')}
        className={`chip ${activeCategory === 'all' ? '[aria-pressed=true]' : ''}`}
        aria-pressed={activeCategory === 'all'}
        role="tab"
      >
        <span className="bn" lang="bn">সব</span>
        <span className="en" lang="en">All</span>
      </button>
      {categories.map(([cat, label]) => (
        <button
          key={cat}
          onClick={() => handleCategoryClick(cat)}
          className={`chip ${activeCategory === cat ? '[aria-pressed=true]' : ''}`}
          aria-pressed={activeCategory === cat}
          role="tab"
        >
          <span className="bn" lang="bn">{label.bn}</span>
          <span className="en" lang="en">{label.en}</span>
        </button>
      ))}
    </div>
  );
}