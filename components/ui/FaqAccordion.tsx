'use client';

import { useState, useCallback } from 'react';
import { type Bi, type Locale } from '@/lib/bilingual';
import { type Faq } from '@/lib/content';

interface FaqAccordionProps {
  faqs: Faq[];
  locale: Locale;
}

export function FaqAccordion({ faqs, locale }: FaqAccordionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  const toggleFaq = (id: string, isOpen: boolean) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (isOpen) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleCopyClick = useCallback(async (e: React.MouseEvent<HTMLDivElement>) => {
    const target = (e.target as HTMLElement).closest('button[data-copy]') as HTMLButtonElement | null;
    if (!target) return;
    const value = target.getAttribute('data-copy');
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      const bnSpan = target.querySelector('.bn');
      const enSpan = target.querySelector('.en');
      const origBn = bnSpan?.textContent;
      const origEn = enSpan?.textContent;
      if (bnSpan) bnSpan.textContent = 'কপি হয়েছে';
      if (enSpan) enSpan.textContent = 'Copied';
      setTimeout(() => {
        if (bnSpan && origBn) bnSpan.textContent = origBn;
        if (enSpan && origEn) enSpan.textContent = origEn;
      }, 1500);
    } catch {
      // Clipboard API unavailable; ignore gracefully
    }
  }, []);

  return (
    <div
      className="faq-list"
      role="list"
      aria-label={t({ bn: 'প্রশ্নোত্তর', en: 'Frequently asked questions' })}
      onClick={handleCopyClick}
    >
      {faqs.map((faq) => (
        <details
          key={faq.id}
          className="faq-item"
          open={openIds.has(faq.id)}
          onToggle={(e) => toggleFaq(faq.id, (e.currentTarget as HTMLDetailsElement).open)}
        >
          <summary className="flex items-center justify-between gap-4 p-4 bg-white border border-gray-200 rounded-lg cursor-pointer list-none">
            <span className="font-medium text-gray-900">
              <span className="bn" lang="bn">{faq.q.bn}</span>
              <span className="en" lang="en">{faq.q.en}</span>
            </span>
            <svg
              className={`i transition-transform ${openIds.has(faq.id) ? 'rotate-90' : ''}`}
              aria-hidden="true"
            >
              <use href="#i-chevron-right" />
            </svg>
          </summary>
          <div className="p-4 pt-3 text-gray-700 bg-white border-x border-b border-gray-200 rounded-b-lg">
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: faq.a[locale] }}
            />
          </div>
        </details>
      ))}
    </div>
  );
}

// FAQ Categories filter (controlled)
export function FaqCategoryFilter({
  categories,
  locale,
  activeCategory,
  onCategoryChange,
}: {
  categories: [string, Bi][];
  locale: Locale;
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
}) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <div className="chips" role="tablist" aria-label={t({ bn: 'প্রশ্ন ক্যাটাগরি', en: 'Question categories' })}>
      <button
        type="button"
        onClick={() => onCategoryChange('all')}
        className="chip"
        aria-pressed={activeCategory === 'all'}
        aria-selected={activeCategory === 'all'}
        role="tab"
      >
        <span className="bn" lang="bn">সব</span>
        <span className="en" lang="en">All</span>
      </button>
      {categories.map(([cat, label]) => (
        <button
          key={cat}
          type="button"
          onClick={() => onCategoryChange(cat)}
          className="chip"
          aria-pressed={activeCategory === cat}
          aria-selected={activeCategory === cat}
          role="tab"
        >
          <span className="bn" lang="bn">{label.bn}</span>
          <span className="en" lang="en">{label.en}</span>
        </button>
      ))}
    </div>
  );
}