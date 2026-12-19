import { getLocale } from '@/lib/bilingual.server';
import { notFound } from 'next/navigation';
import { StayDetailClient } from './StayDetailClient';
import { getStayTypes, getStayUnits, getSettings } from '@/lib/db-content';

export const dynamic = 'force-dynamic';

interface StayDetailPageProps {
  params: Promise<{ slug: string }>;
}

function resolvePhotoUrl(unitSlug: string, photo: string, index: number): string {
  if (photo.startsWith('http://') || photo.startsWith('https://') || photo.startsWith('/')) {
    return photo;
  }
  return `/img/stays/${unitSlug}/${String(index + 1).padStart(2, '0')}-${photo}.jpg`;
}

export default async function StayDetailPage({ params }: StayDetailPageProps) {
  const { slug } = await params;
  const [locale, allTypes, allUnits, site] = await Promise.all([
    getLocale(),
    getStayTypes(),
    getStayUnits(),
    getSettings(),
  ]);

  const stayType = allTypes[slug];
  if (!stayType) notFound();

  const typeUnits = allUnits.filter((u) => u.type === slug);

  const allImages = typeUnits.flatMap((unit) =>
    unit.photos.map((photo, i) => ({
      src: resolvePhotoUrl(unit.slug, photo, i),
      alt: `${unit.name.bn} - ছবি ${i + 1} / ${unit.name.en} - Photo ${i + 1}`,
      caption: unit.name,
    }))
  );

  return (
    <StayDetailClient
      slug={slug}
      stayType={stayType}
      typeUnits={typeUnits}
      allImages={allImages}
      allTypes={allTypes}
      allUnits={allUnits}
      site={site}
      locale={locale}
    />
  );
}