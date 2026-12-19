'use client';

import { type Locale } from '@/lib/bilingual';
import { SITE as SITE_SEED } from '@/lib/content';
import type { SiteConfig } from '@/lib/db-content';
import { VideoRail } from '@/components/ui/VideoCard';
import { Reveal } from '@/components/ui/Reveal';

interface VideosSectionProps {
  locale: Locale;
  site?: SiteConfig;
}

// Use existing verified resort photography as video/reel preview posters
const VIDEOS = [
  { poster: '/img/experience/act-swim.jpg', title: { bn: 'লেকের পানিতে সুইমিং', en: 'Swimming in the lake' }, comingSoon: false },
  { poster: '/img/experience/act-lake-boats.jpg', title: { bn: 'বোটিং', en: 'Boating' }, comingSoon: false },
  { poster: '/img/experience/camp-milkyway.jpg', title: { bn: 'ক্যাম্পফায়ার', en: 'Campfire' }, comingSoon: false },
  { poster: '/img/experience/act-cricket.jpg', title: { bn: 'ক্রিকেট ও গেমস', en: 'Cricket & games' }, comingSoon: false },
  { poster: '/img/experience/camp-hammock.jpg', title: { bn: 'হ্যামক আড্ডা', en: 'Hammock adda' }, comingSoon: false },
];

const REELS = [
  { poster: '/img/gallery/camping/01-camp-milkyway.jpg', title: { bn: 'তারাভরা রাতের ক্যাম্পিং', en: 'Camping under the stars' }, isReel: true },
  { poster: '/img/gallery/stays/02-tree-couple.jpg', title: { bn: 'ট্রি হাউজ ট্যুর', en: 'Tree house tour' }, isReel: true },
  { poster: '/img/gallery/journey/07-route-launch.jpg', title: { bn: 'কাট্টলী লঞ্চ যাত্রা', en: 'Launch ride to Kattoli' }, isReel: true },
];

export function VideosSection({ locale, site = SITE_SEED }: VideosSectionProps) {
  const fbUrl = site.facebook || SITE_SEED.facebook;

  return (
    <section id="videos" className="section section--dark" aria-labelledby="videos-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">ভিডিও ও রিলস</span>
              <span className="en" lang="en">Videos & Reels</span>
            </p>
            <h2 id="videos-heading" className="title font-display">
              <span className="bn" lang="bn">ভিডিওতে কাপ্তাই ইকো ভ্যালি</span>
              <span className="en" lang="en">Kaptai Eco Valley in video</span>
            </h2>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <div className="sub-h">
            <span className="bn" lang="bn">ভিডিও</span>
            <span className="en" lang="en">Videos</span>
          </div>
        </Reveal>

        <Reveal delay={300}>
          <VideoRail videos={VIDEOS} locale={locale} fallbackUrl={fbUrl} />
        </Reveal>

        <Reveal delay={400}>
          <div id="reels" className="sub-h">
            <span className="bn" lang="bn">রিলস</span>
            <span className="en" lang="en">Reels</span>
          </div>
        </Reveal>

        <Reveal delay={500}>
          <VideoRail videos={REELS} locale={locale} isReel fallbackUrl={fbUrl} />
        </Reveal>

        <Reveal delay={600}>
          <div className="yt-follow">
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              <svg className="i" aria-hidden="true"><use href="#i-play"/></svg>
              <span className="bn" lang="bn">ফেসবুক পেজে সব ভিডিও দেখুন</span>
              <span className="en" lang="en">Watch videos on our Facebook page</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}