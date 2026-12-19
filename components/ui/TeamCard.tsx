'use client';

import { useState } from 'react';
import type { Locale } from '@/lib/bilingual';

interface TeamCardProps {
  member: {
    name: string;
    role: string;
    phone: string;
    image: string;
  };
  locale: Locale;
}

export function TeamCard({ member }: TeamCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="person reveal in" role="listitem">
      <div className="pic" aria-hidden="true">
        {member.image && !imgError ? (
          <img
            src={member.image}
            alt=""
            loading="lazy"
            width="190"
            height="190"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        ) : (
          <svg className="i" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        )}
      </div>
      <h3 className="font-display">{member.name}</h3>
      <p className="font-medium text-gray-600">{member.role}</p>
      {member.phone ? (
        <a href={`tel:${member.phone}`} className="text-sm text-emerald-700 hover:underline">
          {member.phone}
        </a>
      ) : null}
    </article>
  );
}

export function TeamGrid({ members, locale }: { members: TeamCardProps['member'][]; locale: Locale }) {
  return (
    <div className="people" role="list" aria-label={locale === 'bn' ? 'আমাদের টিম' : 'Our team'}>
      {members.map((member, index) => (
        <TeamCard key={`${member.name}-${index}`} member={member} locale={locale} />
      ))}
    </div>
  );
}