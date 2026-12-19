'use client';

import { useState, useEffect, useRef } from 'react';
import { bi, type Locale } from '@/lib/bilingual';
import { HERO, HERO_SLIDES, SITE } from '@/lib/content';
import { Reveal } from '@/components/ui/Reveal';

interface HeroProps {
  locale: Locale;
}

export function Hero({ locale }: HeroProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const heroRef = useRef<HTMLDivElement>(null);

  // Auto-slide
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Pause on hover
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const handleMouseEnter = () => setIsPlaying(false);
    const handleMouseLeave = () => setIsPlaying(true);
    hero.addEventListener('mouseenter', handleMouseEnter);
    hero.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      hero.removeEventListener('mouseenter', handleMouseEnter);
      hero.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <section className="hero" ref={heroRef} aria-label={t({ bn: 'হিরো সেকশন', en: 'Hero section' })}>
      {/* Hero Slides */}
      <div className="hero-media" aria-hidden="true">
        {HERO_SLIDES.map((slide, index) => (
          <img
            key={index}
            src={`/img/hero/${slide.src}`}
            alt=""
            className={`hero-slide ${index === currentSlide ? 'active' : ''}`}
            style={{ animationDelay: `${index * 7}s` }}
            width={slide.w}
            height={slide.h}
          />
        ))}
      </div>

      {/* Gradient overlay */}
      <div className="hero-overlay" aria-hidden="true" />

      {/* Content */}
      <div className="hero-inner">
        <Reveal delay={200}>
          <h1 className="font-display">
            <span className="bn" lang="bn">{HERO.h1.bn}</span>
            <span className="en" lang="en">{HERO.h1.en}</span>
          </h1>
        </Reveal>

        <Reveal delay={400}>
          <p className="sub">
            <span className="bn" lang="bn">{HERO.sub.bn}</span>
            <span className="en" lang="en">{HERO.sub.en}</span>
          </p>
        </Reveal>

        <Reveal delay={600}>
          <div className="hero-cta">
            <a
              href="#book"
              className="btn btn-primary"
            >
              <span className="bn" lang="bn">এখনই বুক করুন</span>
              <span className="en" lang="en">Book now</span>
            </a>
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
                locale === 'bn' ? SITE.wa_default_bn : SITE.wa_default_en
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-wa"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.52 3.48A11.915 11.915 0 0012 0C5.373 0 .001 5.373.001 12c0 2.487.806 4.772 2.187 6.644l-1.643 6.644 6.644-1.643A11.916 11.916 0 0020.52 3.48zM12 20.25c3.297 0 6.112-1.13 8.314-3.026l-6.533-6.533a4.078 4.078 0 00-3.213 1.062l-2.011.692-.706 2.045a4.076 4.076 0 001.09 3.268l6.62 6.557A10.008 10.008 0 0012 20.25z"/>
              </svg>
              <span className="bn" lang="bn">হোয়াটসঅ্যাপ</span>
              <span className="en" lang="en">WhatsApp</span>
            </a>
            <a href="#stays" className="btn btn-ghost">
              <span className="bn" lang="bn">থাকার জায়গা দেখুন</span>
              <span className="en" lang="en">View stays</span>
            </a>
          </div>
        </Reveal>

        <Reveal delay={800}>
          {/* Hero Facts */}
          <div className="hero-facts" role="list" aria-label={t({ bn: 'দ্রুত তথ্য', en: 'Quick facts' })}>
            {HERO.facts.map((fact, index) => (
              <div key={index} className="fact-glass" role="listitem">
                <svg className="i" aria-hidden="true"><use href={`#i-${fact.icon}`} /></svg>
                <div>
                  <b>
                    <span className="bn" lang="bn">{fact.b.bn}</span>
                    <span className="en" lang="en">{fact.b.en}</span>
                  </b>
                  <span>
                    <span className="bn" lang="bn">{fact.d.bn}</span>
                    <span className="en" lang="en">{fact.d.en}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {/* Wave divider */}
      <div className="wave" aria-hidden="true">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path
            fill="currentColor"
            d="M0,64 C200,20 400,80 720,64 C1040,48 1240,100 1440,100 L1440,100 L0,100 Z"
          />
        </svg>
      </div>
    </section>
  );
}