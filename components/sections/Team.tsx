'use client';

import { type Locale } from '@/lib/bilingual';
import { TEAM_HEAD, SITE as SITE_SEED } from '@/lib/content';
import type { SiteConfig } from '@/lib/db-content';
import { TeamGrid } from '@/components/ui/TeamCard';
import { Reveal } from '@/components/ui/Reveal';

interface TeamSectionProps {
  teamMembers: { name: string; role: string; phone: string; image: string }[];
  head?: typeof TEAM_HEAD;
  site?: SiteConfig;
  locale: Locale;
}

export function TeamSection({ teamMembers, head = TEAM_HEAD, site = SITE_SEED, locale }: TeamSectionProps) {
  return (
    <section id="team" className="section section--mist" aria-labelledby="team-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{head.eyebrow.bn}</span>
              <span className="en" lang="en">{head.eyebrow.en}</span>
            </p>
            <h2 id="team-heading" className="title font-display">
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
          {teamMembers.length > 0 ? (
            <TeamGrid members={teamMembers} locale={locale} />
          ) : (
            <div className="max-w-xl mx-auto text-center rounded-2xl bg-white p-8 shadow-sm border border-black/10">
              <p className="text-[var(--muted)] mb-4">
                <span className="bn" lang="bn">টিমের প্রোফাইল শীঘ্রই যুক্ত করা হবে। বুকিং বা তথ্যের জন্য সরাসরি যোগাযোগ করুন।</span>
                <span className="en" lang="en">Team profiles will be added soon. For bookings or inquiries, please reach out directly.</span>
              </p>
              <a href={`tel:${site.phone_intl}`} className="btn btn-line btn-sm">
                <svg className="i" aria-hidden="true"><use href="#i-phone"/></svg>
                <span>{site.phone_display}</span>
              </a>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}