'use client';

import { useEffect, useRef, useState } from 'react';
import { bi, type Locale } from '@/lib/bilingual';

interface LightboxProps {
  isOpen: boolean;
  onClose: () => void;
  images: { src: string; alt: string; caption?: { bn: string; en: string } }[];
  initialIndex?: number;
  locale: Locale;
}

export function Lightbox({ isOpen, onClose, images, initialIndex = 0, locale }: LightboxProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isZoomed, setIsZoomed] = useState(false);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Reset to initial index when images change or lightbox opens
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
      setIsZoomed(false);
    }
  }, [isOpen, initialIndex]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
          setIsZoomed(false);
          break;
        case 'ArrowRight':
          setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
          setIsZoomed(false);
          break;
        case ' ':
          e.preventDefault();
          setIsZoomed((prev) => !prev);
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, images.length, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    setIsZoomed(false);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    setIsZoomed(false);
  };

  const toggleZoom = () => {
    setIsZoomed((prev) => !prev);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart) return;
    const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    const dx = touchEnd.x - touchStart.x;
    const dy = touchEnd.y - touchStart.y;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      if (dx > 0) goToPrev();
      else goToNext();
    }
    setTouchStart(null);
  };

  const handleImageClick = () => {
    if (!isZoomed) toggleZoom();
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (isZoomed) {
      e.preventDefault();
      if (e.deltaY > 0) {
        // Could implement zoom out/in here
      }
    }
  };

  if (!isOpen || images.length === 0) return null;

  const currentImage = images[currentIndex];

  return (
    <div
      className={`lb ${isZoomed ? 'zoom' : ''} open`}
      role="dialog"
      aria-modal="true"
      aria-label={t({ bn: 'ছবি দেখুন', en: 'View image' })}
      onClick={onClose}
    >
      {/* Top bar */}
      <div className="lb-bar">
        <div className="lb-cap">
          {currentImage.caption && (
            <span>
              <span className="bn" lang="bn">{currentImage.caption.bn}</span>
              <span className="en" lang="en">{currentImage.caption.en}</span>
            </span>
          )}
        </div>
        <span className="lb-count" aria-label={t({ bn: 'ছবি সংখ্যা', en: 'Image count' })}>
          {currentIndex + 1} / {images.length}
        </span>
        <button
          className="lb-btn"
          onClick={onClose}
          aria-label={t({ bn: 'বন্ধ করুন', en: 'Close' })}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Image stage */}
      <div
        className="lb-stage"
        ref={containerRef}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            if (isZoomed) setIsZoomed(false);
            else onClose();
          }
        }}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {images.length > 1 && !isZoomed && (
          <>
            <button
              className="lb-nav lb-prev"
              onClick={(e) => { e.stopPropagation(); goToPrev(); }}
              aria-label={t({ bn: 'পূর্বের ছবি', en: 'Previous image' })}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              className="lb-nav lb-next"
              onClick={(e) => { e.stopPropagation(); goToNext(); }}
              aria-label={t({ bn: 'পরবর্তী ছবি', en: 'Next image' })}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        <div className="lb-content">
          <img
            ref={imageRef}
            src={currentImage.src}
            alt={currentImage.alt}
            onClick={(e) => { e.stopPropagation(); handleImageClick(); }}
            style={{
              cursor: isZoomed ? 'zoom-out' : 'zoom-in',
              touchAction: isZoomed ? 'auto' : 'pan-y',
            }}
          />
        </div>
      </div>

      {/* Zoom indicator */}
      {isZoomed && (
        <div className="lb-note" aria-live="polite">
          <span className="bn" lang="bn">স্ক্রোল বা পিন্চ করে জুম করুন। আবার ক্লিক করে বন্ধ করুন।</span>
          <span className="en" lang="en">Scroll or pinch to zoom. Click again to exit.</span>
        </div>
      )}
    </div>
  );
}

// Lightbox trigger component for gallery images
interface GalleryImageProps {
  src: string;
  alt: string;
  caption?: { bn: string; en: string };
  images: { src: string; alt: string; caption?: { bn: string; en: string } }[];
  index: number;
  locale: Locale;
}

export function GalleryImage({ src, alt, caption, images, index, locale }: GalleryImageProps) {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsLightboxOpen(true)}
        className="w-full h-full block"
        aria-label={locale === 'bn' ? `ছবি দেখুন: ${caption?.bn || alt}` : `View image: ${caption?.en || alt}`}
      >
        <img src={src} alt={alt} loading="lazy" className="w-full h-full object-cover" />
      </button>

      <Lightbox
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        images={images}
        initialIndex={index}
        locale={locale}
      />
    </>
  );
}