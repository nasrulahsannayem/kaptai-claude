'use client';

import { useEffect, useState } from 'react';
import { bi, type Locale, LANG_COOKIE, useLang } from '@/lib/bilingual';

export function LanguageToggle() {
  const { lang, toggleLang } = useLang();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="lang" aria-hidden="true" />;
  }

  return (
    <div className="lang" role="group" aria-label={lang === 'bn' ? 'ভাষা পরিবর্তন' : 'Change language'}>
      <button
        onClick={toggleLang}
        aria-pressed={lang === 'bn'}
        className={lang === 'bn' ? 'active' : ''}
      >
        <span className="bn" lang="bn">বাংলা</span>
        <span className="en" lang="en">English</span>
      </button>
      <button
        onClick={toggleLang}
        aria-pressed={lang === 'en'}
        className={lang === 'en' ? 'active' : ''}
      >
        <span className="bn" lang="bn">বাংলা</span>
        <span className="en" lang="en">English</span>
      </button>
    </div>
  );
}

// Alternative: Dropdown-style language selector
export function LanguageSelect() {
  const { lang, toggleLang } = useLang();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <select className="lang-select" aria-hidden="true" />;
  }

  return (
    <select
      value={lang}
      onChange={(e) => {
        const newLang = e.target.value as Locale;
        if (newLang !== lang) toggleLang();
      }}
      className="lang-select border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
      aria-label={lang === 'bn' ? 'ভাষা নির্বাচন' : 'Select language'}
    >
      <option value="bn">বাংলা</option>
      <option value="en">English</option>
    </select>
  );
}