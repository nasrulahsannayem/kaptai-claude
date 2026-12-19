'use client';

import { useState, useEffect } from 'react';
import { bi, type Locale } from '@/lib/bilingual';
import { fetchDashboard } from './lib/dashboard-fetch';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'settings' | 'team'>('settings');
  const [settings, setSettings] = useState<any>({});
  const [team, setTeam] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [locale, setLocale] = useState<Locale>('en');

  // New team member form state
  const [newMember, setNewMember] = useState({ name: '', role: '', phone: '', image: '', displayOrder: 0 });

  const t = (obj: { bn: string; en: string }) => obj[locale];

  // Initialize locale
  useEffect(() => {
    const savedLang = localStorage.getItem('kev-lang') as Locale | null;
    if (savedLang === 'bn' || savedLang === 'en') {
      setLocale(savedLang);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    setLoading(true);
    try {
      const { settings, team } = await fetchDashboard();
      setSettings(settings);
      setTeam(team);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setMessage(t({ bn: 'সংরক্ষণ হচ্ছে...', en: 'Saving...' }));
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'general', value: settings }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(t({ bn: 'সেটিংস সফলভাবে সংরক্ষিত!', en: 'Settings saved successfully!' }));
      } else if (data.code === 'DB_UNAVAILABLE') {
        setMessage(t({ bn: 'ডাটাবেস এখন সংযুক্ত নয়। সংরক্ষণ করতে MySQL সংযোগ চালু করুন।', en: 'Database is not connected. Configure MySQL to save changes.' }));
      } else {
        setMessage(t({ bn: 'ত্রুটি: ', en: 'Error: ' }) + (data.error || t({ bn: 'ব্যর্থ হয়েছে', en: 'Request failed' })));
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setMessage(t({ bn: 'ত্রুটি: ', en: 'Error: ' }) + msg);
    }
  }

  async function handleAddTeamMember(e: React.FormEvent) {
    e.preventDefault();
    setMessage(t({ bn: 'টিম মেম্বার যোগ হচ্ছে...', en: 'Adding team member...' }));
    try {
      const res = await fetch('/api/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMember),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(t({ bn: 'টিম মেম্বার যোগ করা হয়েছে!', en: 'Team member added!' }));
        setNewMember({ name: '', role: '', phone: '', image: '', displayOrder: 0 });
        fetchDashboardData();
      } else if (data.code === 'DB_UNAVAILABLE') {
        setMessage(t({ bn: 'ডাটাবেস এখন সংযুক্ত নয়। সংরক্ষণ করতে MySQL সংযোগ চালু করুন।', en: 'Database is not connected. Configure MySQL to save changes.' }));
      } else {
        setMessage(t({ bn: 'ত্রুটি: ', en: 'Error: ' }) + (data.error || t({ bn: 'ব্যর্থ হয়েছে', en: 'Request failed' })));
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setMessage(t({ bn: 'ত্রুটি: ', en: 'Error: ' }) + msg);
    }
  }

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-600">{t({ bn: 'অ্যাডমিন ড্যাশবোর্ড লোড হচ্ছে...', en: 'Loading Admin Dashboard...' })}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-gray-200 pb-3" role="tablist" aria-label={t({ bn: 'ড্যাশবোর্ড সেকশন', en: 'Dashboard sections' })}>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'settings'}
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'settings'
              ? 'bg-emerald-600 text-white'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          {t({ bn: 'সাধারণ সেটিংস', en: 'General Settings' })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'team'}
          onClick={() => setActiveTab('team')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'team'
              ? 'bg-emerald-600 text-white'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          {t({ bn: 'টিম মেম্বার', en: 'Team Members' })}
        </button>
      </div>

      {message && (
        <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-md" role="status">
          {message}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">{t({ bn: 'সাধারণ কনফিগারেশন', en: 'General Configuration' })}</h3>
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">{t({ bn: 'হোয়াটসঅ্যাপ নম্বর', en: 'WhatsApp Number' })}</label>
              <input
                type="text"
                value={settings.whatsapp || ''}
                onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t({ bn: 'ফোন নম্বর', en: 'Phone Number' })}</label>
              <input
                type="text"
                value={settings.phone || ''}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t({ bn: 'ইমেইল ঠিকানা', en: 'Email Address' })}</label>
              <input
                type="email"
                value={settings.email || ''}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
              />
            </div>
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none"
            >
              {t({ bn: 'সেটিংস সংরক্ষণ', en: 'Save Settings' })}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'team' && (
        <div className="space-y-6">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">{t({ bn: 'টিম মেম্বার যোগ করুন', en: 'Add Team Member' })}</h3>
            <form onSubmit={handleAddTeamMember} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">{t({ bn: 'নাম', en: 'Name' })}</label>
                <input
                  type="text"
                  required
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t({ bn: 'ভূমিকা', en: 'Role' })}</label>
                <input
                  type="text"
                  required
                  value={newMember.role}
                  onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t({ bn: 'ফোন', en: 'Phone' })}</label>
                <input
                  type="text"
                  required
                  value={newMember.phone}
                  onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t({ bn: 'ছবির URL', en: 'Image URL' })}</label>
                <input
                  type="text"
                  required
                  value={newMember.image}
                  onChange={(e) => setNewMember({ ...newMember, image: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none"
                >
                  {t({ bn: 'টিম মেম্বার যোগ করুন', en: 'Add Team Member' })}
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">{t({ bn: 'বর্তমান টিম মেম্বার', en: 'Existing Team Members' })}</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {team.map((member) => (
                <div key={member.id} className="border border-gray-200 rounded-lg p-4 flex flex-col items-center">
                  <img src={member.image} alt={member.name} className="w-24 h-24 rounded-full object-cover mb-2" />
                  <h4 className="font-bold">{member.name}</h4>
                  <p className="text-sm text-gray-600">{member.role}</p>
                  <p className="text-xs text-gray-500">{member.phone}</p>
                </div>
              ))}
              {team.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500">
                  {t({ bn: 'কোনো টিম মেম্বার নেই। উপরে একটি যোগ করুন।', en: 'No team members yet. Add one above.' })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}