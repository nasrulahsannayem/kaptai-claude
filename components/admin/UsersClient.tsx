'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, Search, KeyRound, Trash2, Pencil, X } from 'lucide-react';
import type { Locale } from '@/lib/bilingual';
import {
  ADMIN_MODULES,
  ADMIN_ROLES,
  MODULE_LABELS,
  ROLE_LABELS,
  getPresetPermissions,
  hasPermission,
  type AdminModule,
  type AdminRole,
  type PermissionMap,
} from '@/lib/rbac';

interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  permissions: PermissionMap;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

interface AuditLogRow {
  id: number;
  action: string;
  summary: string;
  createdAt: string;
  actorEmail: string | null;
}

interface UsersClientProps {
  currentAdminId: number;
  locale: Locale;
}

function countAccessibleModules(user: AdminUserRow): string {
  const count = ADMIN_MODULES.filter((mod) =>
    hasPermission(user.role, user.permissions, mod, 'view')
  ).length;
  return `${count}/${ADMIN_MODULES.length}`;
}

export function UsersClient({ currentAdminId, locale }: UsersClientProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbUnavailable, setDbUnavailable] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [globalSuccess, setGlobalSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | AdminRole>('all');

  // Create / Edit modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState<AdminRole>('editor');
  const [formPermissions, setFormPermissions] = useState<PermissionMap>(() =>
    getPresetPermissions('editor')
  );
  const [formActive, setFormActive] = useState(true);
  const [formMustChange, setFormMustChange] = useState(false);
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reset password modal state
  const [resetTarget, setResetTarget] = useState<AdminUserRow | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetMustChange, setResetMustChange] = useState(true);
  const [showResetPw, setShowResetPw] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetting, setResetting] = useState(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setGlobalError('');
    try {
      const [usersRes, logsRes] = await Promise.all([
        fetch('/api/admin/users', { cache: 'no-store' }),
        fetch('/api/admin/audit-logs', { cache: 'no-store' }),
      ]);
      const usersJson = await usersRes.json();
      const logsJson = await logsRes.json();

      if (usersRes.status === 503 || usersJson.code === 'DB_UNAVAILABLE') {
        setDbUnavailable(true);
        setUsers([]);
        setLogs([]);
        return;
      }

      if (!usersRes.ok || !usersJson.success) {
        setGlobalError(usersJson.error || 'Failed to load admin users');
        return;
      }

      setDbUnavailable(false);
      setUsers(usersJson.data || []);
      if (logsRes.ok && logsJson.success) {
        setLogs(logsJson.data || []);
      }
    } catch {
      setGlobalError('Could not load admin users from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.isActive).length;
    const superAdmins = users.filter((u) => u.role === 'super_admin' && u.isActive).length;
    return { total, active, superAdmins };
  }, [users]);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormPassword('');
    setFormRole('editor');
    setFormPermissions(getPresetPermissions('editor'));
    setFormActive(true);
    setFormMustChange(true);
    setFormError('');
    setEditorOpen(true);
  };

  const openEditModal = (u: AdminUserRow) => {
    setEditingUser(u);
    setFormName(u.name);
    setFormEmail(u.email);
    setFormPassword('');
    setFormRole(u.role);
    setFormPermissions(structuredClone(u.permissions));
    setFormActive(u.isActive);
    setFormMustChange(u.mustChangePassword);
    setFormError('');
    setEditorOpen(true);
  };

  const handleRoleChange = (nextRole: AdminRole) => {
    setFormRole(nextRole);
    setFormPermissions(getPresetPermissions(nextRole));
  };

  const togglePermission = (mod: AdminModule, field: 'view' | 'manage') => {
    if (formRole === 'super_admin') return;
    setFormPermissions((prev) => {
      const current = prev[mod];
      if (field === 'manage') {
        const nextManage = !current.manage;
        return {
          ...prev,
          [mod]: { view: nextManage ? true : current.view, manage: nextManage },
        };
      }
      const nextView = !current.view;
      return {
        ...prev,
        [mod]: { view: nextView, manage: nextView ? current.manage : false },
      };
    });
  };

  const handleSaveUser = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setGlobalSuccess('');

    if (formName.trim().length < 2) {
      setFormError(t({ bn: 'নাম কমপক্ষে ২ অক্ষরের হতে হবে।', en: 'Name must be at least 2 characters.' }));
      return;
    }

    if (!editingUser) {
      if (
        formPassword.length < 8 ||
        !/[A-Za-z]/.test(formPassword) ||
        !/\d/.test(formPassword)
      ) {
        setFormError(
          t({
            bn: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের এবং অক্ষর ও সংখ্যা উভয় থাকতে হবে।',
            en: 'Password must be at least 8 characters and include letters and numbers.',
          })
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const url = editingUser ? `/api/admin/users/${editingUser.id}` : '/api/admin/users';
      const method = editingUser ? 'PATCH' : 'POST';
      const payload = editingUser
        ? {
            name: formName.trim(),
            email: formEmail.trim().toLowerCase(),
            role: formRole,
            permissions: formPermissions,
            isActive: formActive,
            mustChangePassword: formMustChange,
          }
        : {
            name: formName.trim(),
            email: formEmail.trim().toLowerCase(),
            password: formPassword,
            role: formRole,
            permissions: formPermissions,
            isActive: formActive,
            mustChangePassword: formMustChange,
          };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.error || t({ bn: 'সংরক্ষণ করা যায়নি।', en: 'Could not save user.' }));
        return;
      }

      setEditorOpen(false);
      setGlobalSuccess(
        editingUser
          ? t({ bn: 'ইউজার তথ্য আপডেট হয়েছে।', en: 'User updated successfully.' })
          : t({ bn: 'নতুন অ্যাডমিন ইউজার তৈরি হয়েছে।', en: 'New admin user created.' })
      );
      await loadData();
    } catch {
      setFormError(t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetError('');
    setGlobalSuccess('');

    if (
      resetPassword.length < 8 ||
      !/[A-Za-z]/.test(resetPassword) ||
      !/\d/.test(resetPassword)
    ) {
      setResetError(
        t({
          bn: 'নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের এবং অক্ষর ও সংখ্যা উভয় থাকতে হবে।',
          en: 'Password must be at least 8 characters with letters and numbers.',
        })
      );
      return;
    }

    setResetting(true);
    try {
      const res = await fetch(`/api/admin/users/${resetTarget.id}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newPassword: resetPassword,
          mustChangePassword: resetMustChange,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setResetError(data.error || t({ bn: 'রিসেট ব্যর্থ হয়েছে।', en: 'Password reset failed.' }));
        return;
      }
      setGlobalSuccess(
        t({
          bn: `${resetTarget.email}-এর পাসওয়ার্ড রিসেট হয়েছে এবং পুরোনো সেশন বাতিল হয়েছে।`,
          en: `Password reset for ${resetTarget.email}. Active sessions were invalidated.`,
        })
      );
      setResetTarget(null);
      setResetPassword('');
      await loadData();
    } catch {
      setResetError(t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }));
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleteError('');
    setGlobalSuccess('');
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setDeleteError(data.error || t({ bn: 'ডিলিট করা যায়নি।', en: 'Could not delete user.' }));
        return;
      }
      setGlobalSuccess(
        t({
          bn: `${deleteTarget.email} অ্যাকাউন্টটি মুছে ফেলা হয়েছে।`,
          en: `Deleted account ${deleteTarget.email}.`,
        })
      );
      setDeleteTarget(null);
      await loadData();
    } catch {
      setDeleteError(t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-medium text-slate-900">
            {t({ bn: 'ইউজার ও রোল ম্যানেজমেন্ট', en: 'Users & Roles' })}
          </h1>
          <p className="text-sm text-slate-600 mt-1 mb-0">
            {t({
              bn: 'নতুন অ্যাডমিন তৈরি, রোল ও মডিউল পারমিশন নির্ধারণ, পাসওয়ার্ড রিসেট এবং অ্যাকাউন্ট নিয়ন্ত্রণ করুন।',
              en: 'Create admin accounts, assign role presets and module permissions, reset passwords, and manage access.',
            })}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          disabled={dbUnavailable}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t({ bn: 'নতুন ইউজার তৈরি', en: 'Create user' })}</span>
        </button>
      </div>

      {/* Quiet summary row */}
      <div className="flex flex-wrap items-center gap-6 py-3 border-y border-slate-200 text-sm">
        <div>
          <span className="text-slate-500">{t({ bn: 'মোট ইউজার: ', en: 'Total users: ' })}</span>
          <span className="font-semibold text-slate-900 tabular-nums">{stats.total}</span>
        </div>
        <div>
          <span className="text-slate-500">{t({ bn: 'সক্রিয়: ', en: 'Active: ' })}</span>
          <span className="font-semibold text-emerald-700 tabular-nums">{stats.active}</span>
        </div>
        <div>
          <span className="text-slate-500">{t({ bn: 'সক্রিয় সুপার অ্যাডমিন: ', en: 'Active Super Admins: ' })}</span>
          <span className="font-semibold text-slate-900 tabular-nums">{stats.superAdmins}</span>
        </div>
      </div>

      {globalSuccess && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm" role="status">
          {globalSuccess}
        </div>
      )}

      {globalError && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
          {globalError}
        </div>
      )}

      {dbUnavailable && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm" role="status">
          {t({
            bn: 'MySQL সংযুক্ত না থাকায় অ্যাডমিন ইউজার তালিকা লোড করা যায়নি। DATABASE_URL সেট করে সিড স্ক্রিপ্ট চালান।',
            en: 'Cannot load admin users while MySQL is offline. Configure DATABASE_URL and run the seed script.',
          })}
        </div>
      )}

      {/* Search & filter controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t({ bn: 'নাম বা ইমেইল দিয়ে খুঁজুন...', en: 'Search by name or email...' })}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {(['all', ...ADMIN_ROLES] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                roleFilter === r
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r === 'all' ? t({ bn: 'সবাই', en: 'All' }) : ROLE_LABELS[r][locale]}
            </button>
          ))}
        </div>
      </div>

      {/* Users table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left font-medium">{t({ bn: 'নাম ও ইমেইল', en: 'User' })}</th>
                <th className="px-5 py-3 text-left font-medium">{t({ bn: 'রোল', en: 'Role' })}</th>
                <th className="px-5 py-3 text-left font-medium">{t({ bn: 'মডিউল এক্সেস', en: 'Access' })}</th>
                <th className="px-5 py-3 text-left font-medium">{t({ bn: 'অবস্থা', en: 'Status' })}</th>
                <th className="px-5 py-3 text-left font-medium">{t({ bn: 'শেষ লগইন', en: 'Last Login' })}</th>
                <th className="px-5 py-3 text-right font-medium">{t({ bn: 'অ্যাকশন', en: 'Actions' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="px-5 py-4">
                      <div className="h-5 bg-slate-100 rounded animate-pulse w-2/3" />
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    {t({ bn: 'কোনো অ্যাডমিন ইউজার পাওয়া যায়নি।', en: 'No matching admin users found.' })}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isSelf = u.id === currentAdminId;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-slate-900">
                          {u.name}
                          {isSelf && (
                            <span className="ml-2 text-xs text-slate-400 font-normal">
                              ({t({ bn: 'আপনি', en: 'You' })})
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 whitespace-nowrap">
                        {ROLE_LABELS[u.role][locale]}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 tabular-nums whitespace-nowrap">
                        {countAccessibleModules(u)} {t({ bn: 'মডিউল', en: 'modules' })}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className={u.isActive ? 'text-emerald-700 font-medium text-xs' : 'text-red-600 font-medium text-xs'}>
                          {u.isActive
                            ? t({ bn: 'সক্রিয়', en: 'Active' })
                            : t({ bn: 'নিষ্ক্রিয়', en: 'Disabled' })}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {u.lastLoginAt
                          ? new Date(u.lastLoginAt).toLocaleString(locale === 'bn' ? 'bn-BD' : 'en-US')
                          : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                            title={t({ bn: 'এডিট করুন', en: 'Edit user' })}
                            aria-label={`${t({ bn: 'এডিট', en: 'Edit' })} ${u.email}`}
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget(u);
                              setResetPassword('');
                              setResetMustChange(true);
                              setResetError('');
                            }}
                            className="p-2 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded-lg"
                            title={t({ bn: 'পাসওয়ার্ড রিসেট', en: 'Reset password' })}
                            aria-label={`${t({ bn: 'পাসওয়ার্ড রিসেট', en: 'Reset password' })} ${u.email}`}
                          >
                            <KeyRound className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => {
                              setDeleteTarget(u);
                              setDeleteError('');
                            }}
                            className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"
                            title={
                              isSelf
                                ? t({ bn: 'নিজের অ্যাকাউন্ট ডিলিট করা যাবে না', en: 'Cannot delete your own account' })
                                : t({ bn: 'ডিলিট করুন', en: 'Delete user' })
                            }
                            aria-label={`${t({ bn: 'ডিলিট', en: 'Delete' })} ${u.email}`}
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit log */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            {t({ bn: 'সাম্প্রতিক অ্যাক্টিভিটি লগ', en: 'Recent Activity Log' })}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-2.5 text-left font-medium">{t({ bn: 'সময়', en: 'Time' })}</th>
                <th className="px-5 py-2.5 text-left font-medium">{t({ bn: 'অ্যাডমিন', en: 'Actor' })}</th>
                <th className="px-5 py-2.5 text-left font-medium">{t({ bn: 'অ্যাকশন', en: 'Action' })}</th>
                <th className="px-5 py-2.5 text-left font-medium">{t({ bn: 'বিবরণ', en: 'Summary' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-6 text-center text-slate-500">
                    {t({ bn: 'এখনো কোনো লগ নেই।', en: 'No activity recorded yet.' })}
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-2.5 text-slate-500 tabular-nums whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString(locale === 'bn' ? 'bn-BD' : 'en-US')}
                    </td>
                    <td className="px-5 py-2.5 text-slate-700 whitespace-nowrap">
                      {log.actorEmail || '—'}
                    </td>
                    <td className="px-5 py-2.5 font-mono text-slate-600 whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="px-5 py-2.5 text-slate-700">{log.summary}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create / Edit modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-slate-200 p-6 space-y-5"
            role="dialog"
            aria-modal="true"
            aria-label={
              editingUser
                ? t({ bn: 'ইউজার এডিট করুন', en: 'Edit user' })
                : t({ bn: 'নতুন ইউজার তৈরি করুন', en: 'Create user' })
            }
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingUser
                  ? t({ bn: 'ইউজার ও পারমিশন সম্পাদনা', en: 'Edit User & Permissions' })
                  : t({ bn: 'নতুন অ্যাডমিন ইউজার', en: 'New Admin User' })}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label={t({ bn: 'বন্ধ করুন', en: 'Close' })}
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveUser} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="u-name" className="block text-sm font-medium text-slate-700 mb-1">
                    {t({ bn: 'নাম *', en: 'Name *' })}
                  </label>
                  <input
                    id="u-name"
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label htmlFor="u-email" className="block text-sm font-medium text-slate-700 mb-1">
                    {t({ bn: 'ইমেইল *', en: 'Email *' })}
                  </label>
                  <input
                    id="u-email"
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              {!editingUser && (
                <div>
                  <label htmlFor="u-password" className="block text-sm font-medium text-slate-700 mb-1">
                    {t({ bn: 'প্রাথমিক পাসওয়ার্ড *', en: 'Initial Password *' })}
                  </label>
                  <div className="relative">
                    <input
                      id="u-password"
                      type={showCreatePassword ? 'text' : 'password'}
                      required
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      placeholder={t({ bn: 'কমপক্ষে ৮ অক্ষর (অক্ষর + সংখ্যা)', en: 'Min 8 chars (letters + numbers)' })}
                      className="w-full px-3 py-2 pr-16 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCreatePassword((p) => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-900 px-2 py-1"
                    >
                      {showCreatePassword ? t({ bn: 'লুকান', en: 'Hide' }) : t({ bn: 'দেখুন', en: 'Show' })}
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label htmlFor="u-role" className="block text-sm font-medium text-slate-700 mb-1">
                    {t({ bn: 'প্রিসেট রোল', en: 'Preset Role' })}
                  </label>
                  <select
                    id="u-role"
                    value={formRole}
                    onChange={(e) => handleRoleChange(e.target.value as AdminRole)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {ADMIN_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r][locale]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 pt-2 sm:pt-6">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formActive}
                      onChange={(e) => setFormActive(e.target.checked)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                    />
                    <span>{t({ bn: 'অ্যাকাউন্ট সক্রিয়', en: 'Account active' })}</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formMustChange}
                      onChange={(e) => setFormMustChange(e.target.checked)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                    />
                    <span>
                      {t({
                        bn: 'পরবর্তী লগইনে পাসওয়ার্ড পরিবর্তন বাধ্যতামূলক',
                        en: 'Require password change on next sign-in',
                      })}
                    </span>
                  </label>
                </div>
              </div>

              {/* Per-module permissions matrix */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-slate-900">
                    {t({ bn: 'মডিউলভিত্তিক এক্সেস পারমিশন', en: 'Module Permissions' })}
                  </h3>
                  {formRole === 'super_admin' && (
                    <span className="text-xs text-emerald-700">
                      {t({ bn: 'সুপার অ্যাডমিনের সব এক্সেস স্বয়ংক্রিয়ভাবে চালু থাকে', en: 'Super Admin always has full access' })}
                    </span>
                  )}
                </div>
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                  <div className="grid grid-cols-3 px-4 py-2 bg-slate-50 text-xs font-medium text-slate-500">
                    <span>{t({ bn: 'মডিউল', en: 'Module' })}</span>
                    <span className="text-center">{t({ bn: 'দেখা (View)', en: 'View' })}</span>
                    <span className="text-center">{t({ bn: 'সম্পাদনা (Manage)', en: 'Manage' })}</span>
                  </div>
                  {ADMIN_MODULES.map((mod) => (
                    <div key={mod} className="grid grid-cols-3 px-4 py-2.5 items-center text-sm">
                      <span className="text-slate-700">{MODULE_LABELS[mod][locale]}</span>
                      <div className="flex justify-center">
                        <input
                          type="checkbox"
                          aria-label={`${MODULE_LABELS[mod][locale]} view`}
                          disabled={formRole === 'super_admin'}
                          checked={formRole === 'super_admin' || formPermissions[mod].view}
                          onChange={() => togglePermission(mod, 'view')}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600 disabled:opacity-50"
                        />
                      </div>
                      <div className="flex justify-center">
                        <input
                          type="checkbox"
                          aria-label={`${MODULE_LABELS[mod][locale]} manage`}
                          disabled={formRole === 'super_admin'}
                          checked={formRole === 'super_admin' || formPermissions[mod].manage}
                          onChange={() => togglePermission(mod, 'manage')}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600 disabled:opacity-50"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  {t({ bn: 'বাতিল', en: 'Cancel' })}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {submitting
                    ? t({ bn: 'সংরক্ষণ হচ্ছে...', en: 'Saving...' })
                    : editingUser
                    ? t({ bn: 'পরিবর্তন সংরক্ষণ', en: 'Save changes' })
                    : t({ bn: 'ইউজার তৈরি করুন', en: 'Create user' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset password modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 space-y-4"
            role="dialog"
            aria-modal="true"
            aria-label={t({ bn: 'পাসওয়ার্ড রিসেট', en: 'Reset password' })}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                {t({ bn: 'পাসওয়ার্ড রিসেট করুন', en: 'Reset User Password' })}
              </h2>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label={t({ bn: 'বন্ধ করুন', en: 'Close' })}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs text-slate-600 mb-0">
              {t({
                bn: `${resetTarget.email}-এর জন্য নতুন পাসওয়ার্ড সেট করুন। সেট করলে ওই ইউজারের চলমান সব সেশন বাতিল হয়ে যাবে।`,
                en: `Set a new password for ${resetTarget.email}. All active sessions for this user will sign out immediately.`,
              })}
            </p>

            {resetError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
                {resetError}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label htmlFor="reset-pw" className="block text-sm font-medium text-slate-700 mb-1">
                  {t({ bn: 'নতুন পাসওয়ার্ড', en: 'New password' })}
                </label>
                <div className="relative">
                  <input
                    id="reset-pw"
                    type={showResetPw ? 'text' : 'password'}
                    required
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    placeholder={t({ bn: 'কমপক্ষে ৮ অক্ষর (অক্ষর + সংখ্যা)', en: 'Min 8 chars (letters + numbers)' })}
                    className="w-full px-3 py-2 pr-16 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPw((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-900 px-2 py-1"
                  >
                    {showResetPw ? t({ bn: 'লুকান', en: 'Hide' }) : t({ bn: 'দেখুন', en: 'Show' })}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={resetMustChange}
                  onChange={(e) => setResetMustChange(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                />
                <span>
                  {t({
                    bn: 'পরবর্তী লগইনে পাসওয়ার্ড পরিবর্তন বাধ্যতামূলক',
                    en: 'Require password change on next sign-in',
                  })}
                </span>
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  {t({ bn: 'বাতিল', en: 'Cancel' })}
                </button>
                <button
                  type="submit"
                  disabled={resetting}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-50"
                >
                  {resetting ? t({ bn: 'রিসেট হচ্ছে...', en: 'Resetting...' }) : t({ bn: 'রিসেট করুন', en: 'Reset password' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 space-y-4"
            role="dialog"
            aria-modal="true"
            aria-label={t({ bn: 'ইউজার ডিলিট নিশ্চিতকরণ', en: 'Confirm delete user' })}
          >
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'অ্যাকাউন্ট ডিলিট করবেন?', en: 'Delete admin account?' })}
            </h2>
            <p className="text-sm text-slate-600 mb-0">
              {t({
                bn: `${deleteTarget.name} (${deleteTarget.email}) অ্যাকাউন্টটি স্থায়ীভাবে মুছে ফেলা হবে।`,
                en: `${deleteTarget.name} (${deleteTarget.email}) will be permanently removed.`,
              })}
            </p>
            {deleteError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
                {deleteError}
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                {t({ bn: 'বাতিল', en: 'Cancel' })}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteUser}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? t({ bn: 'ডিলিট হচ্ছে...', en: 'Deleting...' }) : t({ bn: 'ডিলিট করুন', en: 'Delete user' })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
