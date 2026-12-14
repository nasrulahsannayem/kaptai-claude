'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { bi, type Locale, LANG_COOKIE, useLang } from '@/lib/bilingual';
import { LanguageToggle } from './LanguageToggle';
import { SITE, NAV } from '@/lib/content';

const BRAND_LOGO = '/img/logo.svg';

export function Navbar() {
  const { lang, toggleLang } = useLang();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const t = (obj: { bn: string; en: string }) => obj[lang];

  if (!mounted) {
    return (
      <header className="site-header" aria-hidden="true">
        <nav className="nav" aria-label="Main navigation">
          <a href="/" className="brand" aria-label={t({ bn: 'কাপ্তাই ইকো ভ্যালি - হোম', en: 'Kaptai Eco Valley - Home' })}>
            <svg className="w-10 h-10 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v12M4 8h12M4 12h12M4 16h12M4 20h12" />
            </svg>
            <div>
              <b>Kaptai Eco Valley</b>
              <small>{t({ bn: 'লংগদু · রাঙ্গামাটি', en: 'Langadu · Rangamati' })}</small>
            </div>
          </a>
        </nav>
      </header>
    );
  }

  return (
    <>
      {/* Header */}
      <header className="site-header" role="banner">
        <nav className="nav" aria-label={t({ bn: 'প্রধান নেভিগেশন', en: 'Main navigation' })}>
          {/* Brand */}
          <a href="/" className="brand" aria-label={t({ bn: 'কাপ্তাই ইকো ভ্যালি - হোম', en: 'Kaptai Eco Valley - Home' })}>
            <svg className="w-10 h-10 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v12M4 8h12M4 12h12M4 16h12M4 20h12" />
            </svg>
            <div>
              <b>Kaptai Eco Valley</b>
              <small>{t({ bn: 'লংগদু · রাঙ্গামাটি', en: 'Langadu · Rangamati' })}</small>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <div className="nav-links" role="navigation" aria-label={t({ bn: 'প্রধান মেনু', en: 'Main menu' })}>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link"
              >
                <span className="bn" lang="bn">{item.bi.bn}</span>
                <span className="en" lang="en">{item.bi.en}</span>
              </Link>
            ))}
          </div>

          {/* Language Toggle */}
          <LanguageToggle />

          {/* Mobile Menu Button */}
          <button
            className="menu-btn"
            onClick={() => setIsDrawerOpen(true)}
            aria-label={t({ bn: 'মেনু খোলুন', en: 'Open menu' })}
            aria-expanded={isDrawerOpen}
            aria-controls="mobile-drawer"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* CTA Button (Desktop) */}
          <a
            href={SITE.bookingForm}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            aria-label={t({ bn: 'এখনই বুক করুন', en: 'Book now' })}
          >
            <span className="bn" lang="bn">এখনই বুক করুন</span>
            <span className="en" lang="en">Book now</span>
          </a>
        </nav>
      </header>

      {/* Mobile Drawer */}
      <div
        id="mobile-drawer"
        className={`drawer ${isDrawerOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={t({ bn: 'মোবাইল মেনু', en: 'Mobile menu' })}
      >
        <button
          className="x"
          onClick={() => setIsDrawerOpen(false)}
          aria-label={t({ bn: 'মেনু বন্ধ করুন', en: 'Close menu' })}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <nav className="flex-1" aria-label={t({ bn: 'মোবাইল নেভিগেশন', en: 'Mobile navigation' })}>
          <ul className="space-y-2" role="list">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="dl"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  <span className="bn" lang="bn">{item.bi.bn}</span>
                  <span className="en" lang="en">{item.bi.en}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="pt-4 border-t border-white/10">
          <a
            href={SITE.bookingForm}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-block"
            onClick={() => setIsDrawerOpen(false)}
          >
            <span className="bn" lang="bn">এখনই বুক করুন</span>
            <span className="en" lang="en">Book now</span>
          </a>
          <a
            href="https://wa.me/8801577299381"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-wa btn-block"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.52 3.48A11.915 11.915 0 0012 0C5.373 0 .001 5.373.001 12c0 2.487.806 4.772 2.187 6.644l-1.643 6.644 6.644-1.643A11.916 11.916 0 0020.52 3.48zM12 20.25c3.297 0 6.112-1.13 8.314-3.026l-6.533-6.533a4.078 4.078 0 00-3.213 1.062l-2.011.692-.706 2.045a4.076 4.076 0 001.09 3.268l6.62 6.557A10.008 10.008 0 0012 20.25z"/>
            </svg>
            <span className="bn" lang="bn">হোয়াটসঅ্যাপ</span>
            <span className="en" lang="en">WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Backdrop */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-70 bg-black/50 lg:hidden"
          onClick={() => setIsDrawerOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}