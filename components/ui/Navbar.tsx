'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLang } from '@/lib/bilingual';
import { LanguageToggle } from './LanguageToggle';
import { SITE as SITE_SEED, NAV } from '@/lib/content';
import type { SiteConfig } from '@/lib/db-content';

interface NavbarProps {
  site?: SiteConfig;
}

export function Navbar({ site = SITE_SEED }: NavbarProps) {
  const { lang } = useLang();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const t = (obj: { bn: string; en: string }) => obj[lang];
  const waHref = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
    lang === 'bn' ? site.wa_default_bn : site.wa_default_en
  )}`;

  // Close drawer on Escape key
  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen]);

  return (
    <>
      {/* Header */}
      <header className="site-header" role="banner">
        <nav className="nav" aria-label={t({ bn: 'প্রধান নেভিগেশন', en: 'Main navigation' })}>
          {/* Brand */}
          <Link href="/" className="brand" aria-label={t({ bn: `${site.name_bn} - হোম`, en: `${site.name_en} - Home` })}>
            <img
              src="/img/logo.png"
              alt=""
              width={46}
              height={46}
              className="rounded-full object-cover"
            />
            <div>
              <b>
                <span className="bn" lang="bn">{site.name_bn}</span>
                <span className="en" lang="en">{site.name_en}</span>
              </b>
              <small>
                <span className="bn" lang="bn">{site.location_bn}</span>
                <span className="en" lang="en">{site.location_en}</span>
              </small>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="nav-links" aria-label={t({ bn: 'প্রধান মেনু', en: 'Main menu' })}>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={`/${item.href}`}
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
            type="button"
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
          <Link
            href="/#book"
            className="btn btn-primary"
            aria-label={t({ bn: 'এখনই বুক করুন', en: 'Book now' })}
          >
            <span className="bn" lang="bn">এখনই বুক করুন</span>
            <span className="en" lang="en">Book now</span>
          </Link>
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
          type="button"
          className="x"
          onClick={() => setIsDrawerOpen(false)}
          aria-label={t({ bn: 'মেনু বন্ধ করুন', en: 'Close menu' })}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <nav className="flex-1" aria-label={t({ bn: 'মোবাইল নেভিগেশন', en: 'Mobile navigation' })}>
          <ul className="space-y-2 list-none p-0 m-0" role="list">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={`/${item.href}`}
                  className="dl block"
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
          <Link
            href="/#book"
            className="btn btn-primary btn-block"
            onClick={() => setIsDrawerOpen(false)}
          >
            <span className="bn" lang="bn">এখনই বুক করুন</span>
            <span className="en" lang="en">Book now</span>
          </Link>
          <a
            href={waHref}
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
          className="fixed inset-0 z-[70] bg-black/50 lg:hidden"
          onClick={() => setIsDrawerOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}