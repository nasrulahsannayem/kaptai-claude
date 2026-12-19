'use client';

import type { Locale } from '@/lib/bilingual';

interface VideoCardProps {
  video: {
    poster: string;
    title: { bn: string; en: string };
    url?: string;
    isReel?: boolean;
    comingSoon?: boolean;
  };
  locale: Locale;
  fallbackUrl?: string;
}

export function VideoCard({ video, locale, fallbackUrl }: VideoCardProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  if (video.comingSoon) {
    return (
      <article className="soon" aria-label={t({ bn: 'শীঘ্রই আসছে', en: 'Coming soon' })}>
        <svg className="i" aria-hidden="true"><use href="#i-play"/></svg>
        <p>
          <span className="bn" lang="bn">শীঘ্রই আসছে</span>
          <span className="en" lang="en">Coming soon</span>
        </p>
      </article>
    );
  }

  const href = video.url || fallbackUrl || '#videos';
  const isExternal = href.startsWith('http');

  return (
    <a
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className={video.isReel ? 'reel' : 'vid'}
      role="listitem"
      aria-label={t(video.title)}
    >
      <img
        src={video.poster}
        alt=""
        loading="lazy"
        width="400"
        height={video.isReel ? 711 : 225}
      />
      <div className="playbtn" aria-hidden="true">
        <svg className="i" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
      </div>
      <div className="v-title">
        <span className="bn" lang="bn">{video.title.bn}</span>
        <span className="en" lang="en">{video.title.en}</span>
      </div>
    </a>
  );
}

export function VideoRail({
  videos,
  locale,
  isReel = false,
  fallbackUrl,
}: {
  videos: VideoCardProps['video'][];
  locale: Locale;
  isReel?: boolean;
  fallbackUrl?: string;
}) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <div className={isReel ? 'reel-rail' : 'vid-grid'} role="list" aria-label={t({ bn: 'ভিডিও', en: 'Videos' })}>
      {videos.map((video, index) => (
        <VideoCard key={`${video.poster}-${index}`} video={video} locale={locale} fallbackUrl={fallbackUrl} />
      ))}
    </div>
  );
}