'use client';

import { bi, type Locale } from '@/lib/bilingual';

interface DocumentCardProps {
  doc: {
    title: { bn: string; en: string };
    description?: { bn: string; en: string };
    thumbnail?: string;
    url: string;
    empty?: boolean;
  };
  locale: Locale;
}

export function DocumentCard({ doc, locale }: DocumentCardProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  if (doc.empty) {
    return (
      <article className="doc empty" aria-label={t({ bn: 'খালি ডকুমেন্ট স্লট', en: 'Empty document slot' })}>
        <div className="thumb" aria-hidden="true">
          <svg className="i" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div className="tx">
          <h3 className="font-display">
            <span className="bn" lang="bn">ডকুমেন্ট যোগ করা হয়নি</span>
            <span className="en" lang="en">No document added</span>
          </h3>
        </div>
      </article>
    );
  }

  return (
    <article className="doc reveal" tabIndex={0}>
      <a href={doc.url} target="_blank" rel="noopener noreferrer" className="block h-full" aria-label={t(doc.title)}>
        <div className="thumb" aria-hidden="true">
          {doc.thumbnail ? (
            <img src={doc.thumbnail} alt="" loading="lazy" width="300" height="225" />
          ) : (
            <svg className="i" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          )}
        </div>
        <div className="tx">
          <h3 className="font-display">
            <span className="bn" lang="bn">{doc.title.bn}</span>
            <span className="en" lang="en">{doc.title.en}</span>
          </h3>
          {doc.description && (
            <p>
              <span className="bn" lang="bn">{doc.description.bn}</span>
              <span className="en" lang="en">{doc.description.en}</span>
            </p>
          )}
        </div>
      </a>
    </article>
  );
}

export function DocumentGrid({ docs, locale }: { docs: DocumentCardProps['doc'][]; locale: Locale }) {
  return (
    <div className="docs" role="list" aria-label={locale === 'bn' ? 'ডকুমেন্ট' : 'Documents'}>
      {docs.map((doc, index) => (
        <DocumentCard key={index} doc={doc} locale={locale} />
      ))}
    </div>
  );
}