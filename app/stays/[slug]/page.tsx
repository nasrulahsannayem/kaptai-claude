import { getLocale } from '@/lib/bilingual.server';
import { notFound } from 'next/navigation';
import { StayDetailClient } from './StayDetailClient';
import { type StayType, type StayUnit, TYPES, UNITS, SITE } from '@/lib/content';

interface StayDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(TYPES).map((slug) => ({ slug }));
}

export default async function StayDetailPage({ params }: StayDetailPageProps) {
  const { slug } = await params;
  const locale = await getLocale();

  // Get stay type from content
  const stayType = TYPES[slug];
  if (!stayType) notFound();

  // Get units for this type
  const typeUnits = UNITS.filter((u) => u.type === slug);

  // Prepare all images for lightbox
  const allImages = typeUnits.flatMap((unit) =>
    unit.photos.map((photo, i) => ({
      src: `/img/stays/${unit.slug}/${String(i + 1).padStart(2, '0')}-${photo}.jpg`,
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
      locale={locale}
    />
  );
}