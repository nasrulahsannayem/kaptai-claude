'use client';

import { useState, type FormEvent } from 'react';
import { signOut } from 'next-auth/react';
import type { Locale } from '@/lib/bilingual';
import {
  ADMIN_MODULES,
  MODULE_LABELS,
  ROLE_LABELS,
  hasPermission,
  type AdminRole,
  type PermissionMap,
} from '@/lib/rbac';

interface AccountUser {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  permissions: PermissionMap;
  mustChangePassword: boolean;
}

export function AccountClient({ user, locale }: { user: AccountUser; locale: Locale }) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  // Profile form
  const [name, setName] = useState(user.name);
  const [profileStatus, setProfileStatus] = useState<{ kind: 'idle' | 'ok' | 'err'; msg: string }>({
    kind: 'idle',
    msg: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Email change form
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [emailStatus, setEmailStatus] = useState<{ kind: 'idle' | 'ok' | 'err'; msg: string }>({
    kind: 'idle',
    msg: '',
  });
  const [savingEmail, setSavingEmail] = useState(false);

  // Password change form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{ kind: 'idle' | 'ok' | 'err'; msg: string }>({
    kind: 'idle',
    msg: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setProfileStatus({ kind: 'idle', msg: '' });
    if (name.trim().length < 2) {
      setProfileStatus({
        kind: 'err',
        msg: t({ bn: 'নাম কমপক্ষে ২ অক্ষরের হতে হবে।', en: 'Name must be at least 2 characters.' }),
      });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch('/api/admin/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'profile', name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setProfileStatus({
          kind: 'err',
          msg: data.error || t({ bn: 'নাম আপডেট ব্যর্থ হয়েছে।', en: 'Failed to update name.' }),
        });
      } else {
        setProfileStatus({
          kind: 'ok',
          msg: t({ bn: 'নাম সফলভাবে আপডেট হয়েছে।', en: 'Display name updated successfully.' }),
        });
      }
    } catch {
      setProfileStatus({
        kind: 'err',
        msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Could not reach server.' }),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEmailStatus({ kind: 'idle', msg: '' });

    if (!newEmail.trim() || !emailPassword) {
      setEmailStatus({
        kind: 'err',
        msg: t({
          bn: 'নতুন ইমেইল এবং বর্তমান পাসওয়ার্ড উভয়ই লিখুন।',
          en: 'Enter both your new email and current password.',
        }),
      });
      return;
    }

    setSavingEmail(true);
    try {
      const res = await fetch('/api/admin/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'email',
          email: newEmail.trim().toLowerCase(),
          currentPassword: emailPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setEmailStatus({
          kind: 'err',
          msg: data.error || t({ bn: 'ইমেইল পরিবর্তন ব্যর্থ হয়েছে।', en: 'Failed to change email.' }),
        });
        setSavingEmail(false);
        return;
      }

      setEmailStatus({
        kind: 'ok',
        msg: t({
          bn: 'ইমেইল পরিবর্তন হয়েছে। নিরাপত্তার জন্য আবার সাইন-ইন করতে রিডাইরেক্ট করা হচ্ছে...',
          en: 'Email updated. Redirecting to sign in again...',
        }),
      });
      setTimeout(() => {
        void signOut({ callbackUrl: '/admin/login?notice=reauth' });
      }, 900);
    } catch {
      setEmailStatus({
        kind: 'err',
        msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Could not reach server.' }),
      });
      setSavingEmail(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordStatus({ kind: 'idle', msg: '' });

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordStatus({
        kind: 'err',
        msg: t({ bn: 'সবগুলো পাসওয়ার্ড ঘর পূরণ করুন।', en: 'Please fill in all password fields.' }),
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        kind: 'err',
        msg: t({ bn: 'নতুন পাসওয়ার্ড দুটি মেলেনি।', en: 'New passwords do not match.' }),
      });
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordStatus({
        kind: 'err',
        msg: t({
          bn: 'নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের এবং অক্ষর ও সংখ্যা উভয় থাকতে হবে।',
          en: 'New password must be at least 8 characters and include letters and numbers.',
        }),
      });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch('/api/admin/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'password',
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setPasswordStatus({
          kind: 'err',
          msg: data.error || t({ bn: 'পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।', en: 'Failed to change password.' }),
        });
        setSavingPassword(false);
        return;
      }

      setPasswordStatus({
        kind: 'ok',
        msg: t({
          bn: 'পাসওয়ার্ড পরিবর্তন হয়েছে। নিরাপত্তার জন্য আবার সাইন-ইন করতে রিডাইরেক্ট করা হচ্ছে...',
          en: 'Password changed. Redirecting to sign in again...',
        }),
      });
      setTimeout(() => {
        void signOut({ callbackUrl: '/admin/login?notice=reauth' });
      }, 900);
    } catch {
      setPasswordStatus({
        kind: 'err',
        msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Could not reach server.' }),
      });
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-medium text-slate-900">
          {t({ bn: 'আমার অ্যাকাউন্ট ও নিরাপত্তা', en: 'My Account & Security' })}
        </h1>
        <p className="text-sm text-slate-600 mt-1 mb-0">
          {t({
            bn: 'আপনার নাম, লগইন ইমেইল, পাসওয়ার্ড এবং বর্তমান এক্সেস অনুমতি দেখুন।',
            en: 'Manage your display name, sign-in email, password, and active permissions.',
          })}
        </p>
      </div>

      {user.mustChangePassword && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm" role="status">
          {t({
            bn: 'আপনার অ্যাকাউন্টে অস্থায়ী পাসওয়ার্ড সেট করা আছে। নিচে থেকে নতুন পাসওয়ার্ড সেট করে নিন।',
            en: 'Your account currently uses a temporary password. Please set a new password below.',
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Profile + Name */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'প্রোফাইল তথ্য', en: 'Profile Information' })}
            </h2>
            <p className="text-xs text-slate-500 mt-1 mb-0">
              {ROLE_LABELS[user.role][locale]} · {user.email}
            </p>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label htmlFor="account-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                {t({ bn: 'প্রদর্শনের নাম', en: 'Display name' })}
              </label>
              <input
                id="account-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
            </div>

            {profileStatus.kind !== 'idle' && (
              <p
                className={`text-sm mb-0 ${profileStatus.kind === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}
                role={profileStatus.kind === 'err' ? 'alert' : 'status'}
              >
                {profileStatus.msg}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            >
              {savingProfile ? t({ bn: 'সংরক্ষণ হচ্ছে...', en: 'Saving...' }) : t({ bn: 'নাম সংরক্ষণ করুন', en: 'Save name' })}
            </button>
          </form>
        </section>

        {/* Permission summary */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'আমার মডিউল এক্সেস', en: 'My Module Access' })}
            </h2>
            <p className="text-xs text-slate-500 mt-1 mb-0">
              {t({
                bn: 'এই অনুমতিগুলো শুধু সুপার অ্যাডমিন পরিবর্তন করতে পারবেন।',
                en: 'Permissions are managed by a Super Admin.',
              })}
            </p>
          </div>
          <div className="divide-y divide-slate-100 text-sm">
            {ADMIN_MODULES.map((mod) => {
              const canView = hasPermission(user.role, user.permissions, mod, 'view');
              const canManage = hasPermission(user.role, user.permissions, mod, 'manage');
              const accessText = canManage
                ? t({ bn: 'দেখা ও সম্পাদনা', en: 'View & manage' })
                : canView
                ? t({ bn: 'শুধু দেখা', en: 'View only' })
                : t({ bn: 'অনুমতি নেই', en: 'No access' });
              return (
                <div key={mod} className="py-2 flex items-center justify-between gap-4">
                  <span className="text-slate-700">{MODULE_LABELS[mod][locale]}</span>
                  <span className={canView ? 'text-emerald-700 font-medium text-xs' : 'text-slate-400 text-xs'}>
                    {accessText}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Change Email */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'লগইন ইমেইল পরিবর্তন', en: 'Change Sign-in Email' })}
            </h2>
            <p className="text-xs text-slate-500 mt-1 mb-0">
              {t({
                bn: 'ইমেইল পরিবর্তনের পর নিরাপত্তার জন্য নতুন ইমেইল দিয়ে আবার সাইন-ইন করতে হবে।',
                en: 'After changing your email, you will be asked to sign in again.',
              })}
            </p>
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label htmlFor="account-new-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                {t({ bn: 'নতুন ইমেইল', en: 'New email' })}
              </label>
              <input
                id="account-new-email"
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="new@kaptaiecovalley.com"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
            </div>

            <div>
              <label htmlFor="account-email-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                {t({ bn: 'বর্তমান পাসওয়ার্ড', en: 'Current password' })}
              </label>
              <input
                id="account-email-password"
                type={showPasswords ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
            </div>

            {emailStatus.kind !== 'idle' && (
              <p
                className={`text-sm mb-0 ${emailStatus.kind === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}
                role={emailStatus.kind === 'err' ? 'alert' : 'status'}
              >
                {emailStatus.msg}
              </p>
            )}

            <button
              type="submit"
              disabled={savingEmail}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              {savingEmail ? t({ bn: 'আপডেট হচ্ছে...', en: 'Updating...' }) : t({ bn: 'ইমেইল পরিবর্তন করুন', en: 'Update email' })}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {t({ bn: 'পাসওয়ার্ড পরিবর্তন', en: 'Change Password' })}
              </h2>
              <p className="text-xs text-slate-500 mt-1 mb-0">
                {t({
                  bn: 'কমপক্ষে ৮ অক্ষর এবং অক্ষর ও সংখ্যা উভয় থাকতে হবে। পরিবর্তনের পর সব পুরোনো সেশন বাতিল হবে।',
                  en: 'Use at least 8 characters with letters and numbers. All existing sessions will sign out.',
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="text-xs font-medium text-emerald-700 hover:underline whitespace-nowrap"
            >
              {showPasswords ? t({ bn: 'লুকান', en: 'Hide' }) : t({ bn: 'দেখুন', en: 'Show' })}
            </button>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label htmlFor="account-current-pw" className="block text-sm font-medium text-slate-700 mb-1.5">
                {t({ bn: 'বর্তমান পাসওয়ার্ড', en: 'Current password' })}
              </label>
              <input
                id="account-current-pw"
                type={showPasswords ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
            </div>

            <div>
              <label htmlFor="account-new-pw" className="block text-sm font-medium text-slate-700 mb-1.5">
                {t({ bn: 'নতুন পাসওয়ার্ড', en: 'New password' })}
              </label>
              <input
                id="account-new-pw"
                type={showPasswords ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
            </div>

            <div>
              <label htmlFor="account-confirm-pw" className="block text-sm font-medium text-slate-700 mb-1.5">
                {t({ bn: 'নতুন পাসওয়ার্ড নিশ্চিত করুন', en: 'Confirm new password' })}
              </label>
              <input
                id="account-confirm-pw"
                type={showPasswords ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
            </div>

            {passwordStatus.kind !== 'idle' && (
              <p
                className={`text-sm mb-0 ${passwordStatus.kind === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}
                role={passwordStatus.kind === 'err' ? 'alert' : 'status'}
              >
                {passwordStatus.msg}
              </p>
            )}

            <button
              type="submit"
              disabled={savingPassword}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              {savingPassword
                ? t({ bn: 'পরিবর্তন হচ্ছে...', en: 'Updating...' })
                : t({ bn: 'পাসওয়ার্ড পরিবর্তন করুন', en: 'Update password' })}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
