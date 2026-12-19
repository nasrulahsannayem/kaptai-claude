'use client';

import { useState, useMemo } from 'react';
import type { Bi, Locale } from '@/lib/bilingual';
import {
  GALLERY_HEAD as GALLERY_HEAD_SEED,
  GALLERY as GALLERY_SEED,
  GAL_CATS as GAL_CATS_SEED,
  type GalleryItem,
} from '@/lib/content';
import { GalleryMasonry, GalleryCategoryFilter } from '@/components/ui/GalleryItem';
import { Reveal } from '@/components/ui/Reveal';

interface GallerySectionProps {
  locale: Locale;
  items?: GalleryItem[];
  categories?: [string, Bi][];
  head?: typeof GALLERY_HEAD_SEED;
}

export function GallerySection({
  locale,
  items = GALLERY_SEED,
  categories = GAL_CATS_SEED,
  head = GALLERY_HEAD_SEED,
}: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return items;
    return items.filter((item) => item.cat === activeCategory);
  }, [activeCategory, items]);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
  };

  return (
    <section id="gallery" className="section" aria-labelledby="gallery-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{head.eyebrow.bn}</span>
              <span className="en" lang="en">{head.eyebrow.en}</span>
            </p>
            <h2 id="gallery-heading" className="title font-display">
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
          <GalleryCategoryFilter locale={locale} categories={categories} onCategoryChange={handleCategoryChange} />
        </Reveal>

        <Reveal delay={300}>
          <GalleryMasonry items={filteredItems} locale={locale} />
        </Reveal>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">
              <span className="bn" lang="bn">এই ক্যাটাগরিতে কোনো ছবি পাওয়া যায়নি।</span>
              <span className="en" lang="en">No images found in this category.</span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}