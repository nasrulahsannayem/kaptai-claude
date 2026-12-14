'use client';

import { useState, useMemo } from 'react';
import { bi, type Locale } from '@/lib/bilingual';
import { GALLERY_HEAD, GALLERY, GAL_CATS, gallerySrc } from '@/lib/content';
import { GalleryMasonry, GalleryCategoryFilter } from '@/components/ui/GalleryItem';
import { Reveal } from '@/components/ui/Reveal';

interface GallerySectionProps {
  locale: Locale;
}

export function GallerySection({ locale }: GallerySectionProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return GALLERY;
    return GALLERY.filter((item) => item.cat === activeCategory);
  }, [activeCategory]);

  // Prepare images for lightbox
  const images = useMemo(() => filteredItems.map((item) => ({
    src: gallerySrc(item),
    alt: t(item.cap),
    caption: item.cap,
  })), [filteredItems]);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
  };

  return (
    <section id="gallery" className="section" aria-labelledby="gallery-heading">
      <div className="container">
        <Reveal>
          <div className="section-head center">
            <p className="eyebrow">
              <span className="bn" lang="bn">{GALLERY_HEAD.eyebrow.bn}</span>
              <span className="en" lang="en">{GALLERY_HEAD.eyebrow.en}</span>
            </p>
            <h2 id="gallery-heading" className="title font-display">
              <span className="bn" lang="bn">{GALLERY_HEAD.title.bn}</span>
              <span className="en" lang="en">{GALLERY_HEAD.title.en}</span>
            </h2>
            <p className="lead">
              <span className="bn" lang="bn">{GALLERY_HEAD.lead.bn}</span>
              <span className="en" lang="en">{GALLERY_HEAD.lead.en}</span>
            </p>
          </div>
        </Reveal>

        <Reveal delay={200}>
          <GalleryCategoryFilter locale={locale} onCategoryChange={handleCategoryChange} />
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