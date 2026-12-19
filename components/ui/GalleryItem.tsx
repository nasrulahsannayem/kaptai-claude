'use client';

import { useState } from 'react';
import type { Bi, Locale } from '@/lib/bilingual';
import { type GalleryItem, GAL_CATS as GAL_CATS_SEED, gallerySrc, galleryFull } from '@/lib/content';
import { GalleryImage } from './Lightbox';

interface GalleryItemProps {
  item: GalleryItem;
  index: number;
  images: { src: string; alt: string; caption?: { bn: string; en: string } }[];
  locale: Locale;
}

export function GalleryItemComponent({ item, index, images, locale }: GalleryItemProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  return (
    <figure itemScope itemType="https://schema.org/ImageObject">
      <GalleryImage
        src={gallerySrc(item)}
        alt={t(item.cap)}
        caption={item.cap}
        images={images}
        index={index}
        locale={locale}
      />
      <figcaption>
        <span className="bn" lang="bn">{item.cap.bn}</span>
        <span className="en" lang="en">{item.cap.en}</span>
      </figcaption>
      <meta itemProp="contentUrl" content={galleryFull(item)} />
      <meta itemProp="caption" content={t(item.cap)} />
    </figure>
  );
}

// Gallery Masonry component
interface GalleryMasonryProps {
  items: GalleryItem[];
  locale: Locale;
}

export function GalleryMasonry({ items, locale }: GalleryMasonryProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  const images = items.map((item) => ({
    src: galleryFull(item),
    alt: t(item.cap),
    caption: item.cap,
  }));

  return (
    <div className="masonry" role="list" aria-label={t({ bn: 'গ্যালারি', en: 'Gallery' })}>
      {items.map((item, index) => (
        <GalleryItemComponent
          key={`${item.cat}-${item.n}-${item.key}`}
          item={item}
          index={index}
          images={images}
          locale={locale}
        />
      ))}
    </div>
  );
}

// Gallery category filter
export function GalleryCategoryFilter({
  locale,
  onCategoryChange,
  categories = GAL_CATS_SEED,
}: {
  locale: Locale;
  onCategoryChange: (cat: string) => void;
  categories?: [string, Bi][];
}) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [activeCategory, setActiveCategory] = useState('all');

  const handleCategoryClick = (cat: string) => {
    setActiveCategory(cat);
    onCategoryChange(cat);
  };

  return (
    <div className="chips" role="tablist" aria-label={t({ bn: 'গ্যালারি ক্যাটাগরি', en: 'Gallery categories' })}>
      <button
        type="button"
        onClick={() => handleCategoryClick('all')}
        className="chip"
        aria-pressed={activeCategory === 'all'}
        aria-selected={activeCategory === 'all'}
        role="tab"
      >
        <span className="bn" lang="bn">সব</span>
        <span className="en" lang="en">All</span>
      </button>
      {categories.map(([cat, label]) => (
        <button
          key={cat}
          type="button"
          onClick={() => handleCategoryClick(cat)}
          className="chip"
          aria-pressed={activeCategory === cat}
          aria-selected={activeCategory === cat}
          role="tab"
        >
          <span className="bn" lang="bn">{label.bn}</span>
          <span className="en" lang="en">{label.en}</span>
        </button>
      ))}
    </div>
  );
}