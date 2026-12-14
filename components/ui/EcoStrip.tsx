'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { ECO_STRIP } from '@/lib/content';

interface EcoStripProps {
  locale: Locale;
}

export function EcoStrip({ locale }: EcoStripProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <div className="eco-strip" role="list" aria-label={t({ bn: 'ইকো সুবিধা', en: 'Eco amenities' })}>
      {ECO_STRIP.map((item, index) => (
        <span key={index} className="eco-item" role="listitem">
          <svg className="i" aria-hidden="true"><use href={`#i-${item.icon}`} /></svg>
          <span className="bn" lang="bn">{item.text.bn}</span>
          <span className="en" lang="en">{item.text.en}</span>
        </span>
      ))}
    </div>
  );
}