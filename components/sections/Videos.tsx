'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { VideoCard } from '@/components/ui/VideoCard';
import { Reveal } from '@/components/ui/Reveal';

interface VideosSectionProps {
  locale: Locale;
}

// Sample video data - would come from content.ts in production
const VIDEOS = [
  { poster: '/img/videos/act-swim.jpg', title: { bn: 'লেকের পানিতে সুইমিং', en: 'Swimming in the lake' }, url: '#' },
  { poster: '/img/videos/act-lake-boats.jpg', title: { bn: 'বোটিং', en: 'Boating' }, url: '#' },
  { poster: '/img/videos/camp-milkyway.jpg', title: { bn: 'ক্যাম্পফায়ার', en: 'Campfire' }, url: '#' },
  { poster: '/img/videos/act-cricket.jpg', title: { bn: 'ক্রিকেট ও গেমস', en: 'Cricket & games' }, url: '#' },
  { poster: '/img/videos/camp-hammock.jpg', title: { bn: 'হ্যামক আড্ডা', en: 'Hammock adda' }, url: '#' },
];

const REELS = [
  { poster: '/img/reels/reel-1.jpg', title: { bn: 'রিলস ১', en: 'Reel 1' }, url: '#', isReel: true },
  { poster: '/img/reels/reel-2.jpg', title: { bn: 'রিলস ২', en: 'Reel 2' }, url: '#', isReel: true },
  { poster: '/img/reels/reel-3.jpg', title: { bn: 'রিলস ৩', en: 'Reel 3' }, url: '#', isReel: true },
];

export function VideosSection({ locale }: VideosSectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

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
          <VideoCard.VideoRail videos={VIDEOS} locale={locale} />
        </Reveal>

        <Reveal delay={400}>
          <div className="sub-h">
            <span className="bn" lang="bn">রিলস</span>
            <span className="en" lang="en">Reels</span>
          </div>
        </Reveal>

        <Reveal delay={500}>
          <VideoCard.VideoRail videos={REELS} locale={locale} isReel />
        </Reveal>

        <Reveal delay={600}>
          <div className="yt-follow">
            <a
              href="https://www.youtube.com/@kaptaiecovalley"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              <svg className="i" aria-hidden="true"><use href="#i-youtube"/></svg>
              <span className="bn" lang="bn">ইউটিউব চ্যানেলে সব ভিডিও দেখুন</span>
              <span className="en" lang="en">Watch all videos on YouTube</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}