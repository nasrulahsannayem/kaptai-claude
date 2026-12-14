'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { DOCS_HEAD } from '@/lib/content';
import { DocumentCard, DocumentGrid } from '@/components/ui/DocumentCard';
import { Reveal } from '@/components/ui/Reveal';

interface DocumentsSectionProps {
  locale: Locale;
}

export function DocumentsSection({ locale }: DocumentsSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  // Sample documents - would come from content.ts or DB
  const documents = [
    {
      title: { bn: 'ট্রেড লাইসেন্স', en: 'Trade License' },
      description: { bn: 'রিসোর্টের অফিসিয়াল ট্রেড লাইসেন্স', en: 'Official trade license of the resort' },
      thumbnail: '/img/docs/trade-license.jpg',
      url: '/img/docs/trade-license.pdf',
    },
    {
      title: { bn: 'নিবন্ধন সনদ', en: 'Registration Certificate' },
      description: { bn: 'রিসোর্ট নিবন্ধন সনদ', en: 'Resort registration certificate' },
      thumbnail: '/img/docs/registration.jpg',
      url: '/img/docs/registration.pdf',
    },
    {
      title: { bn: 'পরিবেশ ক্লিয়ারেন্স', en: 'Environmental Clearance' },
      description: { bn: 'পরিবেশ অনুমতিপত্র', en: 'Environmental clearance certificate' },
      thumbnail: '/img/docs/environmental.jpg',
      url: '/img/docs/environmental.pdf',
    },
  ];

  return (
    <section id="docs" className="section" aria-labelledby="docs-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{DOCS_HEAD.eyebrow.bn}</span>
              <span className="en" lang="en">{DOCS_HEAD.eyebrow.en}</span>
            </p>
            <h2 id="docs-heading" className="title font-display">
              <span className="bn" lang="bn">{DOCS_HEAD.title.bn}</span>
              <span className="en" lang="en">{DOCS_HEAD.title.en}</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{DOCS_HEAD.lead.bn}</span>
              <span className="en" lang="en">{DOCS_HEAD.lead.en}</span>
            </p>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <DocumentGrid docs={documents} locale={locale} />
        </Reveal>
      </div>
    </section>
  );
}