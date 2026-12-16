'use client';

import { useState, useMemo } from 'react';
import { bi, type Bi, type Locale } from '@/lib/bilingual';
import { type Faq } from '@/lib/content';
import { FaqAccordion, FaqCategoryFilter } from '@/components/ui/FaqAccordion';
import { getFaqs } from '@/lib/db-content';
import { Reveal } from '@/components/ui/Reveal';

interface FAQSectionProps {
  faqs: Faq[];
  categories: [string, Bi][];
  head: any;
  locale: Locale;
}

export function FAQSection({ faqs, categories, head, locale }: FAQSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredFaqs = useMemo(() => {
    if (activeCategory === 'all') return faqs;
    return faqs.filter((faq) => faq.cat === activeCategory);
  }, [activeCategory, faqs]);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
  };

  return (
    <section id="faq" className="section" aria-labelledby="faq-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{head.eyebrow.bn}</span>
              <span className="en" lang="en">{head.eyebrow.en}</span>
            </p>
            <h2 id="faq-heading" className="title font-display">
              <span className="bn" lang="bn">{head.title.bn}</span>
              <span className="en" lang="en">{head.title.en}</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{head.lead.bn}</span>
              <span className="en" lang="en">{head.lead.en}</span>
            </p>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <FaqCategoryFilter categories={categories} locale={locale} onCategoryChange={handleCategoryChange} />
        </Reveal>

        <Reveal delay={300}>
          <div className="faq-layout">
            <aside className="faq-side" aria-label={t({ bn: 'ক্যাটাগরি', en: 'Categories' })}>
              <FaqCategoryFilter categories={categories} locale={locale} onCategoryChange={handleCategoryChange} />
            </aside>
            <div className="faq-main">
              <FaqAccordion faqs={filteredFaqs} locale={locale} />
              {filteredFaqs.length === 0 && (
                <div className="faq-empty show" aria-live="polite">
                  <p>
                    <span className="bn" lang="bn">এই ক্যাটাগরিতে কোনো প্রশ্ন নেই।</span>
                    <span className="en" lang="en">No questions in this category.</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}