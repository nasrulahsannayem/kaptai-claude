'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Search, Pencil, Trash2, X } from 'lucide-react';
import type { Locale } from '@/lib/bilingual';
import {
  BOOKING_STATUS_OPTIONS,
  getStatusMeta,
  normalizeStatus,
} from '@/lib/booking-status';

export interface AdminBookingRow {
  id: number;
  guestName: string;
  checkIn: string;
  checkOut: string;
  status: string | null;
  room: string | null;
  amount: string;
  phone: string | null;
  trxId: string | null;
  createdAt: string | null;
  email: string | null;
  address: string | null;
  nid: string | null;
  discount: string | null;
  paidAmount: string | null;
  dueAmount: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  staySlug: string | null;
  guests: number | null;
}

interface BookingsClientProps {
  initialBookings: AdminBookingRow[];
  canManage: boolean;
  dbUnavailable: boolean;
  locale: Locale;
}

function formatMoney(v: string | number | null | undefined, locale: Locale): string {
  const num = Number(v ?? 0) || 0;
  const formatted = Math.round(num).toLocaleString('en-US');
  if (locale === 'bn') {
    const bn = '০১২৩৪৫৬৭৮৯';
    return '৳' + formatted.replace(/\d/g, (d) => bn[Number(d)]);
  }
  return '৳' + formatted;
}

function formatShortDate(iso: string | null, locale: Locale): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(locale === 'bn' ? 'bn-BD' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function BookingsClient({
  initialBookings,
  canManage,
  dbUnavailable,
  locale,
}: BookingsClientProps) {
  const t = (obj: { bn: string; en: string }) => obj[locale];
  const [rows, setRows] = useState<AdminBookingRow[]>(initialBookings);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  // Edit modal state
  const [editing, setEditing] = useState<AdminBookingRow | null>(null);
  const [editStatus, setEditStatus] = useState('pending');
  const [editRoom, setEditRoom] = useState('');
  const [editAmount, setEditAmount] = useState('0');
  const [editDiscount, setEditDiscount] = useState('0');
  const [editPaid, setEditPaid] = useState('0');
  const [editTrxId, setEditTrxId] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<AdminBookingRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((b) => {
      if (statusFilter !== 'all') {
        const canonical = getStatusMeta(b.status).value;
        if (canonical !== statusFilter) return false;
      }
      if (!q) return true;
      return (
        b.guestName.toLowerCase().includes(q) ||
        (b.phone ?? '').toLowerCase().includes(q) ||
        (b.email ?? '').toLowerCase().includes(q) ||
        (b.room ?? '').toLowerCase().includes(q) ||
        (b.trxId ?? '').toLowerCase().includes(q)
      );
    });
  }, [rows, search, statusFilter]);

  const summary = useMemo(() => {
    let pending = 0;
    let activeConfirmed = 0;
    let totalPaid = 0;
    let totalDue = 0;
    for (const b of rows) {
      const canonical = getStatusMeta(b.status).value;
      if (canonical === 'pending') pending += 1;
      if (canonical === 'Confirmed' || canonical === 'Checked In') activeConfirmed += 1;
      if (canonical !== 'Cancelled') {
        totalPaid += Number(b.paidAmount ?? 0) || 0;
        totalDue += Number(b.dueAmount ?? 0) || 0;
      }
    }
    return { total: rows.length, pending, activeConfirmed, totalPaid, totalDue };
  }, [rows]);

  const handleQuickStatus = async (booking: AdminBookingRow, nextStatus: string) => {
    if (!canManage) return;
    setBusyId(booking.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/bookings?id=${booking.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ kind: 'err', msg: json.error || 'Failed to update status' });
        return;
      }
      setRows((prev) => prev.map((r) => (r.id === booking.id ? { ...r, ...json.data } : r)));
      setFeedback({
        kind: 'ok',
        msg: t({
          bn: `#${booking.id} (${booking.guestName}) স্ট্যাটাস আপডেট হয়েছে।`,
          en: `Updated booking #${booking.id} (${booking.guestName}).`,
        }),
      });
    } catch {
      setFeedback({ kind: 'err', msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }) });
    } finally {
      setBusyId(null);
    }
  };

  const openEdit = (b: AdminBookingRow) => {
    setEditing(b);
    let canonical = 'pending';
    try {
      canonical = normalizeStatus(b.status);
    } catch {
      canonical = 'pending';
    }
    setEditStatus(canonical);
    setEditRoom(b.room ?? '');
    setEditAmount(String(Number(b.amount ?? 0)));
    setEditDiscount(String(Number(b.discount ?? 0)));
    setEditPaid(String(Number(b.paidAmount ?? 0)));
    setEditTrxId(b.trxId ?? '');
  };

  const computedDue = useMemo(() => {
    const a = Number(editAmount) || 0;
    const d = Number(editDiscount) || 0;
    const p = Number(editPaid) || 0;
    return Math.max(0, a - d - p);
  }, [editAmount, editDiscount, editPaid]);

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !canManage) return;
    setSavingEdit(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/bookings?id=${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          room: editRoom.trim(),
          amount: Number(editAmount) || 0,
          discount: Number(editDiscount) || 0,
          paidAmount: Number(editPaid) || 0,
          trxId: editTrxId.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ kind: 'err', msg: json.error || 'Update failed' });
        return;
      }
      setRows((prev) => prev.map((r) => (r.id === editing.id ? { ...r, ...json.data } : r)));
      setEditing(null);
      setFeedback({
        kind: 'ok',
        msg: t({
          bn: `বুকিং #${editing.id} সফলভাবে সংরক্ষিত হয়েছে।`,
          en: `Booking #${editing.id} saved successfully.`,
        }),
      });
    } catch {
      setFeedback({ kind: 'err', msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }) });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || !canManage) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/bookings?id=${deleteTarget.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ kind: 'err', msg: json.error || 'Delete failed' });
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setFeedback({
        kind: 'ok',
        msg: t({
          bn: `বুকিং #${deleteTarget.id} মুছে ফেলা হয়েছে।`,
          en: `Deleted booking #${deleteTarget.id}.`,
        }),
      });
      setDeleteTarget(null);
    } catch {
      setFeedback({ kind: 'err', msg: t({ bn: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', en: 'Network error.' }) });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-medium text-slate-900">
          {t({ bn: 'বুকিং পরিচালনা', en: 'Bookings' })}
        </h1>
        <p className="text-sm text-slate-600 mt-1 mb-0">
          {t({
            bn: 'ওয়েবসাইট ও সরাসরি বুকিংগুলো দেখুন, স্ট্যাটাস ও পেমেন্ট হিসাব আপডেট করুন।',
            en: 'Review guest reservations, update check-in status, rooms, and payment balances.',
          })}
        </p>
      </div>

      {dbUnavailable && (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm" role="status">
          {t({
            bn: 'বুকিং ডেটাবেস এই মুহূর্তে সংযুক্ত নয়। MySQL চালু হলে সব বুকিং এখানে লোড হবে।',
            en: 'The booking database is currently unavailable. Connect MySQL to view and manage live bookings.',
          })}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">{t({ bn: 'মোট বুকিং', en: 'Total Bookings' })}</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{summary.total}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">{t({ bn: 'অপেক্ষমান', en: 'Pending' })}</div>
          <div className="text-2xl font-semibold text-amber-700 mt-1 tabular-nums">{summary.pending}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">{t({ bn: 'নিশ্চিত / চেক-ইন', en: 'Confirmed / Checked In' })}</div>
          <div className="text-2xl font-semibold text-emerald-700 mt-1 tabular-nums">{summary.activeConfirmed}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">{t({ bn: 'মোট আদায় / বাকি', en: 'Paid / Due' })}</div>
          <div className="text-lg font-semibold text-slate-900 mt-1 tabular-nums">
            {formatMoney(summary.totalPaid, locale)}{' '}
            <span className="text-xs font-normal text-slate-500">/ {formatMoney(summary.totalDue, locale)}</span>
          </div>
        </div>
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

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t({
              bn: 'নাম, ফোন, রুম বা TrxID খুঁজুন...',
              en: 'Search guest, phone, room, or TrxID...',
            })}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              statusFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t({ bn: 'সবগুলো', en: 'All' })}
          </button>
          {BOOKING_STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                statusFilter === opt.value
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label[locale]}
            </button>
          ))}
        </div>
      </div>

      {/* Table (Desktop) + Cards (Mobile) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 text-left font-medium">{t({ bn: 'অতিথি', en: 'Guest' })}</th>
                <th className="px-4 py-3 text-left font-medium">{t({ bn: 'রুম / স্টে', en: 'Room / Stay' })}</th>
                <th className="px-4 py-3 text-left font-medium">{t({ bn: 'তারিখ', en: 'Dates' })}</th>
                <th className="px-4 py-3 text-right font-medium">{t({ bn: 'বিল / পেইড / বাকি', en: 'Bill / Paid / Due' })}</th>
                <th className="px-4 py-3 text-left font-medium">{t({ bn: 'স্ট্যাটাস', en: 'Status' })}</th>
                <th className="px-4 py-3 text-right font-medium">{t({ bn: 'অ্যাকশন', en: 'Actions' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    {t({ bn: 'কোনো বুকিং পাওয়া যায়নি।', en: 'No matching bookings found.' })}
                  </td>
                </tr>
              ) : (
                filtered.map((b) => {
                  const meta = getStatusMeta(b.status);
                  return (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-900">
                          #{b.id} · {b.guestName}
                        </div>
                        <div className="text-xs text-slate-500">
                          {b.phone || '—'}
                          {b.email ? ` · ${b.email}` : ''}
                        </div>
                        {b.trxId && (
                          <div className="text-xs font-mono text-emerald-700 mt-0.5">Trx: {b.trxId}</div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        <div>{b.room || b.staySlug || '—'}</div>
                        {b.guests ? (
                          <div className="text-xs text-slate-500">
                            {b.guests} {t({ bn: 'জন অতিথি', en: 'guests' })}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        <div>{formatShortDate(b.checkIn, locale)}</div>
                        <div className="text-slate-400">→ {formatShortDate(b.checkOut, locale)}</div>
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums whitespace-nowrap">
                        <div className="font-medium text-slate-900">{formatMoney(b.amount, locale)}</div>
                        <div className="text-xs text-slate-500">
                          <span className="text-emerald-700">{formatMoney(b.paidAmount, locale)}</span>
                          {' · '}
                          <span className={Number(b.dueAmount ?? 0) > 0 ? 'text-amber-700 font-medium' : ''}>
                            {t({ bn: 'বাকি', en: 'Due' })}: {formatMoney(b.dueAmount, locale)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {canManage ? (
                          <select
                            aria-label={`${t({ bn: 'স্ট্যাটাস', en: 'Status' })} #${b.id}`}
                            value={meta.value}
                            disabled={busyId === b.id}
                            onChange={(e) => handleQuickStatus(b, e.target.value)}
                            className={`text-xs font-medium px-2.5 py-1.5 rounded-lg border ${meta.badgeClass}`}
                          >
                            {BOOKING_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label[locale]}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full border ${meta.badgeClass}`}>
                            {meta.label[locale]}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {canManage && (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(b)}
                              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                              aria-label={`${t({ bn: 'এডিট', en: 'Edit' })} #${b.id}`}
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(b)}
                              className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg"
                              aria-label={`${t({ bn: 'ডিলিট', en: 'Delete' })} #${b.id}`}
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-slate-200">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {t({ bn: 'কোনো বুকিং পাওয়া যায়নি।', en: 'No matching bookings found.' })}
            </div>
          ) : (
            filtered.map((b) => {
              const meta = getStatusMeta(b.status);
              return (
                <div key={b.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium text-slate-900 text-sm">
                        #{b.id} · {b.guestName}
                      </div>
                      <div className="text-xs text-slate-500">{b.phone || '—'}</div>
                    </div>
                    <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full border ${meta.badgeClass}`}>
                      {meta.label[locale]}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                    <span>{b.room || b.staySlug || '—'}</span>
                    <span>
                      {formatShortDate(b.checkIn, locale)} → {formatShortDate(b.checkOut, locale)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="tabular-nums font-medium text-slate-900">
                      {formatMoney(b.amount, locale)} ({t({ bn: 'বাকি', en: 'Due' })}: {formatMoney(b.dueAmount, locale)})
                    </span>
                    {canManage && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(b)}
                          className="px-2.5 py-1 rounded border border-slate-200 text-slate-700"
                        >
                          {t({ bn: 'এডিট', en: 'Edit' })}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(b)}
                          className="px-2.5 py-1 rounded border border-red-200 text-red-700"
                        >
                          {t({ bn: 'ডিলিট', en: 'Delete' })}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-slate-200 p-6 space-y-4"
            role="dialog"
            aria-modal="true"
            aria-label={t({ bn: 'বুকিং সম্পাদনা', en: 'Edit booking' })}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                #{editing.id} · {editing.guestName}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label={t({ bn: 'বন্ধ করুন', en: 'Close' })}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 rounded-lg p-3 space-y-1">
              <div>{t({ bn: 'ফোন', en: 'Phone' })}: {editing.phone || '—'} · {editing.email || '—'}</div>
              <div>{t({ bn: 'ঠিকানা', en: 'Address' })}: {editing.address || '—'} · NID: {editing.nid || '—'}</div>
              <div>{t({ bn: 'তৈরি / আপডেট', en: 'Source' })}: {editing.createdBy || '—'} / {editing.updatedBy || '—'}</div>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="eb-status" className="block text-sm font-medium text-slate-700 mb-1">
                    {t({ bn: 'স্ট্যাটাস', en: 'Status' })}
                  </label>
                  <select
                    id="eb-status"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {BOOKING_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label[locale]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="eb-room" className="block text-sm font-medium text-slate-700 mb-1">
                    {t({ bn: 'রুম / কটেজ', en: 'Room / Cottage' })}
                  </label>
                  <input
                    id="eb-room"
                    type="text"
                    value={editRoom}
                    onChange={(e) => setEditRoom(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="eb-amount" className="block text-sm font-medium text-slate-700 mb-1">
                    {t({ bn: 'মোট বিল (৳)', en: 'Total Bill (৳)' })}
                  </label>
                  <input
                    id="eb-amount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="eb-discount" className="block text-sm font-medium text-slate-700 mb-1">
                    {t({ bn: 'ডিসকাউন্ট (৳)', en: 'Discount (৳)' })}
                  </label>
                  <input
                    id="eb-discount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={editDiscount}
                    onChange={(e) => setEditDiscount(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="eb-paid" className="block text-sm font-medium text-slate-700 mb-1">
                    {t({ bn: 'জমা (৳)', en: 'Paid Amount (৳)' })}
                  </label>
                  <input
                    id="eb-paid"
                    type="number"
                    min="0"
                    step="0.01"
                    value={editPaid}
                    onChange={(e) => setEditPaid(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="eb-trx" className="block text-sm font-medium text-slate-700 mb-1">
                    {t({ bn: 'ট্রানজেকশন আইডি', en: 'Transaction ID' })}
                  </label>
                  <input
                    id="eb-trx"
                    type="text"
                    value={editTrxId}
                    onChange={(e) => setEditTrxId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
                <span className="text-emerald-900 font-medium">{t({ bn: 'বাকি পরিমাণ:', en: 'Calculated Due:' })}</span>
                <span className="font-semibold text-emerald-900 tabular-nums">{formatMoney(computedDue, locale)}</span>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  {t({ bn: 'বাতিল', en: 'Cancel' })}
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {savingEdit ? t({ bn: 'সংরক্ষণ হচ্ছে...', en: 'Saving...' }) : t({ bn: 'সংরক্ষণ করুন', en: 'Save' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 space-y-4"
            role="dialog"
            aria-modal="true"
            aria-label={t({ bn: 'বুকিং ডিলিট নিশ্চিতকরণ', en: 'Confirm delete booking' })}
          >
            <h2 className="text-base font-semibold text-slate-900">
              {t({ bn: 'বুকিং মুছে ফেলবেন?', en: 'Delete booking?' })}
            </h2>
            <p className="text-sm text-slate-600 mb-0">
              {t({
                bn: `বুকিং #${deleteTarget.id} (${deleteTarget.guestName}) স্থায়ীভাবে মুছে ফেলা হবে।`,
                en: `Booking #${deleteTarget.id} (${deleteTarget.guestName}) will be permanently deleted.`,
              })}
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700"
              >
                {t({ bn: 'বাতিল', en: 'Cancel' })}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? t({ bn: 'ডিলিট হচ্ছে...', en: 'Deleting...' }) : t({ bn: 'ডিলিট করুন', en: 'Delete' })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
