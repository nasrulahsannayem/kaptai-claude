'use client';

import { useEffect, useState } from 'react';
import { type Locale, useLang } from '@/lib/bilingual';

export function LanguageToggle() {
  const { lang, setLang } = useLang();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="lang" aria-hidden="true">
        <span style={{ padding: '.32rem .7rem', fontSize: '.8rem', fontWeight: 700 }}>বাংলা</span>
        <span style={{ padding: '.32rem .7rem', fontSize: '.8rem', fontWeight: 700 }}>EN</span>
      </div>
    );
  }

  return (
    <div className="lang" role="group" aria-label={lang === 'bn' ? 'ভাষা পরিবর্তন' : 'Change language'}>
      <button
        type="button"
        onClick={() => setLang('bn')}
        aria-pressed={lang === 'bn'}
        className={lang === 'bn' ? 'active' : ''}
      >
        বাংলা
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={lang === 'en' ? 'active' : ''}
      >
        EN
      </button>
    </div>
  );
}

// Alternative: Dropdown-style language selector
export function LanguageSelect() {
  const { lang, setLang } = useLang();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <select className="lang-select" aria-hidden="true" defaultValue="en"><option value="en">English</option></select>;
  }

  return (
    <select
      value={lang}
      onChange={(e) => {
        const newLang = e.target.value as Locale;
        if (newLang !== lang) setLang(newLang);
      }}
      className="lang-select border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
      aria-label={lang === 'bn' ? 'ভাষা নির্বাচন' : 'Select language'}
    >
      <option value="bn">বাংলা</option>
      <option value="en">English</option>
    </select>
  );
}