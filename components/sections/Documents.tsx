'use client';

import { type Locale } from '@/lib/bilingual';
import { DOCS_HEAD } from '@/lib/content';
import { DocumentGrid } from '@/components/ui/DocumentCard';
import { Reveal } from '@/components/ui/Reveal';

interface DocumentsSectionProps {
  locale: Locale;
}

export function DocumentsSection({ locale }: DocumentsSectionProps) {
  const documents = [
    {
      title: { bn: 'ট্রেড লাইসেন্স', en: 'Trade License' },
      description: { bn: 'অফিসিয়াল কপি দেখতে হোয়াটসঅ্যাপে যোগাযোগ করুন', en: 'Contact us on WhatsApp to request a copy' },
      url: '#book',
      empty: true,
    },
    {
      title: { bn: 'নিবন্ধন সনদ', en: 'Registration Certificate' },
      description: { bn: 'অফিসিয়াল কপি দেখতে হোয়াটসঅ্যাপে যোগাযোগ করুন', en: 'Contact us on WhatsApp to request a copy' },
      url: '#book',
      empty: true,
    },
    {
      title: { bn: 'পরিবেশ ক্লিয়ারেন্স', en: 'Environmental Clearance' },
      description: { bn: 'অফিসিয়াল কপি দেখতে হোয়াটসঅ্যাপে যোগাযোগ করুন', en: 'Contact us on WhatsApp to request a copy' },
      url: '#book',
      empty: true,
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