'use client';

import { bi, type Locale } from '@/lib/bilingual';
import { type GalleryItem, gallerySrc, galleryFull } from '@/lib/content';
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
    <figure className="reveal" itemScope itemType="https://schema.org/ImageObject">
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

  // Prepare images array for lightbox
  const images = items.map((item) => ({
    src: gallerySrc(item),
    alt: t(item.cap),
    caption: item.cap,
  }));

  return (
    <div className="masonry" role="list" aria-label={t({ bn: 'গ্যালারি', en: 'Gallery' })}>
      {items.map((item, index) => (
        <GalleryItemComponent
          key={item.key}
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
export function GalleryCategoryFilter({ locale, onCategoryChange }: { locale: Locale; onCategoryChange: (cat: string) => void }) {
  const { GAL_CATS } = require('@/lib/content');
  const { useState } = require('react');
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [activeCategory, setActiveCategory] = useState('all');

  const handleCategoryClick = (cat: string) => {
    setActiveCategory(cat);
    onCategoryChange(cat);
  };

  return (
    <div className="chips" role="group" aria-label={t({ bn: 'গ্যালারি ক্যাটাগরি', en: 'Gallery categories' })}>
      <button
        onClick={() => handleCategoryClick('all')}
        className={`chip ${activeCategory === 'all' ? '[aria-pressed=true]' : ''}`}
        aria-pressed={activeCategory === 'all'}
        role="tab"
      >
        <span className="bn" lang="bn">সব</span>
        <span className="en" lang="en">All</span>
      </button>
      {GAL_CATS.map(([cat, label]: [string, { bn: string; en: string }]) => (
        <button
          key={cat}
          onClick={() => handleCategoryClick(cat)}
          className={`chip ${activeCategory === cat ? '[aria-pressed=true]' : ''}`}
          aria-pressed={activeCategory === cat}
          role="tab"
        >
          <span className="bn" lang="bn">{label.bn}</span>
          <span className="en" lang="en">{label.en}</span>
        </button>
      ))}
    </div>
  );
}