'use client';

import { useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, Upload, User, X } from 'lucide-react';
import type { Locale } from '@/lib/bilingual';

export interface AdminTeamRow {
  id: number;
  name: string;
  role: string;
  phone: string;
  image: string;
  displayOrder: number | null;
}

interface TeamManagerClientProps {
  initialMembers: AdminTeamRow[];
  canManage: boolean;
  dbUnavailable: boolean;
  locale: Locale;
}

export function TeamManagerClient({
  initialMembers,
  canManage,
  dbUnavailable,
  locale,
}: TeamManagerClientProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [members, setMembers] = useState<AdminTeamRow[]>(initialMembers);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [phone, setPhone] = useState('');
  const [image, setImage] = useState('');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});
  const [deleteTarget, setDeleteTarget] = useState<AdminTeamRow | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setRole('');
    setPhone('');
    setImage('');
    setDisplayOrder(String(members.length));
  };

  const startEdit = (m: AdminTeamRow) => {
    setEditingId(m.id);
    setName(m.name);
    setRole(m.role);
    setPhone(m.phone);
    setImage(m.image);
    setDisplayOrder(String(m.displayOrder ?? 0));
    setFeedback(null);
  };

  const handleUploadFile = async (file: File) => {
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok || !json.success || !json.url) {
        setFeedback({
          kind: 'err',
          msg:
            json.code === 'UPLOAD_UNCONFIGURED'
              ? t({
                  bn: 'Cloudinary কনফিগার করা হয়নি। সরাসরি ছবির URL পেস্ট করুন।',
                  en: 'Cloudinary upload is not configured. Paste an image URL instead.',
                })
              : json.error || 'Upload failed',
        });
        return;
      }
      setImage(json.url);
      setFeedback({
        kind: 'ok',
        msg: t({ bn: 'ছবি আপলোড সফল হয়েছে।', en: 'Photo uploaded.' }),
      });
    } catch {
      setFeedback({ kind: 'err', msg: t({ bn: 'আপলোড ব্যর্থ হয়েছে।', en: 'Upload failed.' }) });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        name: name.trim(),
        role: role.trim(),
        phone: phone.trim(),
        image: image.trim(),
        displayOrder: Number(displayOrder) || 0,
      };
      const res = await fetch('/api/admin/team', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ kind: 'err', msg: json.error || 'Failed to save team member' });
        return;
      }

      const listRes = await fetch('/api/admin/team', { cache: 'no-store' });
      const listJson = await listRes.json();
      if (listRes.ok && listJson.success && Array.isArray(listJson.data)) {
        setMembers(listJson.data);
      }
      setFeedback({
        kind: 'ok',
        msg: editingId
          ? t({ bn: 'টিম মেম্বার আপডেট হয়েছে।', en: 'Team member updated.' })
          : t({ bn: 'নতুন টিম মেম্বার যোগ হয়েছে।', en: 'Team member added.' }),
      });
      resetForm();
    } catch {
      setFeedback({ kind: 'err', msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || !canManage) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/team?id=${deleteTarget.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ kind: 'err', msg: json.error || 'Delete failed' });
        return;
      }
      setMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      setDeleteTarget(null);
      setFeedback({
        kind: 'ok',
        msg: t({ bn: 'টিম মেম্বার মুছে ফেলা হয়েছে।', en: 'Team member removed.' }),
      });
    } catch {
      setFeedback({ kind: 'err', msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-medium text-slate-900">
          {t({ bn: 'টিম ম্যানেজমেন্ট', en: 'Team Management' })}
        </h1>
        <p className="text-sm text-slate-600 mt-1 mb-0">
          {t({
            bn: 'পাবলিক সাইটের টিম সেকশনের সদস্যদের যোগ, সম্পাদনা ও ক্রম নির্ধারণ করুন।',
            en: 'Add, edit, reorder, and remove team members displayed on the public site.',
          })}
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-lg border text-sm ${
            feedback.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
          role={feedback.kind === 'err' ? 'alert' : 'status'}
        >
          {feedback.msg}
        </div>
      )}

      {canManage && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {editingId
                ? t({ bn: 'টিম মেম্বার সম্পাদনা', en: 'Edit Team Member' })
                : t({ bn: 'নতুন টিম মেম্বার যোগ করুন', en: 'Add Team Member' })}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                {t({ bn: 'নতুন যোগে ফিরুন', en: 'Cancel edit' })}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="tm-name" className="block text-sm font-medium text-slate-700 mb-1">
                {t({ bn: 'নাম *', en: 'Name *' })}
              </label>
              <input
                id="tm-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={dbUnavailable}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="tm-role" className="block text-sm font-medium text-slate-700 mb-1">
                {t({ bn: 'পদবি / ভূমিকা *', en: 'Role *' })}
              </label>
              <input
                id="tm-role"
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                disabled={dbUnavailable}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="tm-phone" className="block text-sm font-medium text-slate-700 mb-1">
                {t({ bn: 'ফোন *', en: 'Phone *' })}
              </label>
              <input
                id="tm-phone"
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={dbUnavailable}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="tm-image" className="block text-sm font-medium text-slate-700 mb-1">
                {t({ bn: 'ছবির URL (অথবা আপলোড)', en: 'Image URL (or upload)' })}
              </label>
              <div className="flex gap-2">
                <input
                  id="tm-image"
                  type="text"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://... or /img/..."
                  disabled={dbUnavailable}
                  className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{uploading ? '...' : t({ bn: 'আপলোড', en: 'Upload' })}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={dbUnavailable || uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadFile(f);
                    }}
                  />
                </label>
              </div>
            </div>
            <div>
              <label htmlFor="tm-order" className="block text-sm font-medium text-slate-700 mb-1">
                {t({ bn: 'ক্রম', en: 'Display Order' })}
              </label>
              <input
                id="tm-order"
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                disabled={dbUnavailable}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || dbUnavailable}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>
                {saving
                  ? t({ bn: 'সংরক্ষণ হচ্ছে...', en: 'Saving...' })
                  : editingId
                  ? t({ bn: 'আপডেট করুন', en: 'Update Member' })
                  : t({ bn: 'টিম মেম্বার যোগ করুন', en: 'Add Team Member' })}
              </span>
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            {t({ bn: 'বর্তমান টিম মেম্বার', en: 'Current Team Members' })} ({members.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left font-medium">{t({ bn: 'সদস্য', en: 'Member' })}</th>
                <th className="px-5 py-3 text-left font-medium">{t({ bn: 'পদবি', en: 'Role' })}</th>
                <th className="px-5 py-3 text-left font-medium">{t({ bn: 'ফোন', en: 'Phone' })}</th>
                <th className="px-5 py-3 text-left font-medium">{t({ bn: 'ক্রম', en: 'Order' })}</th>
                <th className="px-5 py-3 text-right font-medium">{t({ bn: 'অ্যাকশন', en: 'Actions' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-500">
                    {t({ bn: 'এখনো কোনো টিম মেম্বার যোগ করা হয়নি।', en: 'No team members added yet.' })}
                  </td>
                </tr>
              ) : (
                members.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                          {m.image && !brokenImages[m.id] ? (
                            <img
                              src={m.image}
                              alt=""
                              referrerPolicy="no-referrer"
                              onError={() => setBrokenImages((p) => ({ ...p, [m.id]: true }))}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-5 h-5 text-slate-400" aria-hidden="true" />
                          )}
                        </div>
                        <span className="font-medium text-slate-900">{m.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{m.role}</td>
                    <td className="px-5 py-3.5 text-slate-600 tabular-nums">{m.phone}</td>
                    <td className="px-5 py-3.5 text-slate-500 tabular-nums">{m.displayOrder ?? 0}</td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {canManage && (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(m)}
                            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                            aria-label={`${t({ bn: 'এডিট', en: 'Edit' })} ${m.name}`}
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(m)}
                            className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg"
                            aria-label={`${t({ bn: 'ডিলিট', en: 'Delete' })} ${m.name}`}
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 space-y-4" role="dialog" aria-modal="true">
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'টিম মেম্বার মুছে ফেলবেন?', en: 'Remove team member?' })}
            </h2>
            <p className="text-sm text-slate-600 mb-0">
              {deleteTarget.name} ({deleteTarget.role})
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700"
              >
                {t({ bn: 'বাতিল', en: 'Cancel' })}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {t({ bn: 'মুছে ফেলুন', en: 'Remove' })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
