'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { REACH } from '@/lib/content';

interface RouteCardProps {
  route: typeof REACH.route1 | typeof REACH.route2;
  locale: Locale;
}

export function RouteCard({ route, locale }: RouteCardProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <div className="route-card reveal">
      <h3 className="flex items-center gap-2 font-display">
        <svg className="i" aria-hidden="true"><use href={`#i-${route.icon}`} /></svg>
        <span>
          <span className="bn" lang="bn">{route.title.bn}</span>
          <span className="en" lang="en">{route.title.en}</span>
        </span>
        {'tag' in route && route.tag && (
          <span className="tagp">
            <span className="bn" lang="bn">{route.tag.bn}</span>
            <span className="en" lang="en">{route.tag.en}</span>
          </span>
        )}
      </h3>
      <ol className="steps" role="list">
        {route.steps.map((step, index) => (
          <li key={index}>
            <b><span className="bn" lang="bn">{step.t.bn}</span><span className="en" lang="en">{step.t.en}</span></b>
            <span className="d">
              <span className="bn" lang="bn">{step.d.bn}</span>
              <span className="en" lang="en">{step.d.en}</span>
            </span>
            {'launches' in step && step.launches && (
              <div className="launches" role="list" aria-label={t({ bn: 'লঞ্চ সময়', en: 'Launch times' })}>
                {step.launches.map((launch, i) => (
                  <span key={i} className={launch.rec ? 'rec' : ''}>
                    <span className="bn" lang="bn">{launch.t.bn}</span>
                    <span className="en" lang="en">{launch.t.en}</span>
                  </span>
                ))}
              </div>
            )}
            {'extra' in step && step.extra && (
              <p className="d" style={{ marginTop: '0.5rem' }}>
                <span className="bn" lang="bn">{step.extra.bn}</span>
                <span className="en" lang="en">{step.extra.en}</span>
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}