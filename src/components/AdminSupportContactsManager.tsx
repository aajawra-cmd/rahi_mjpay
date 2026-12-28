'use client';

import { useEffect, useState } from 'react';
import {
  Plus,
  Phone,
  Mail,
  MessageCircle,
  Edit2,
  Trash2,
  Power,
  Globe,
  Lock,
  Headphones,
  Clock,
  X,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface SupportContact {
  id: string;
  name: string;
  department: string;
  phone: string;
  whatsapp: string | null;
  email: string | null;
  workingHours: string;
  showOnPublic: boolean;
  isActive: boolean;
  sortOrder: number;
}

const emptyForm = {
  name: '',
  department: 'Wallet & Fund Desk',
  phone: '',
  whatsapp: '',
  email: '',
  workingHours: 'Mon–Sat, 9:30 AM – 7:30 PM IST',
  showOnPublic: true,
  isActive: true,
  sortOrder: 0,
};

const departmentPresets = [
  'General Helpdesk',
  'Wallet & Fund Desk',
  'AEPS & DMT Support',
  'IRCTC & Travel Desk',
  'KYC & Onboarding',
  'Distributor VIP Desk',
];

export default function AdminSupportContactsManager() {
  const [contacts, setContacts] = useState<SupportContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadContacts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/support-contacts', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) {
        setContacts(data.contacts || []);
      } else {
        setError(data.error || 'Could not load support contacts');
      }
    } catch {
      setError('Network error while loading support contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...emptyForm, sortOrder: contacts.length + 1 });
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const openEditModal = (c: SupportContact) => {
    setEditingId(c.id);
    setForm({
      name: c.name,
      department: c.department,
      phone: c.phone,
      whatsapp: c.whatsapp || '',
      email: c.email || '',
      workingHours: c.workingHours,
      showOnPublic: c.showOnPublic,
      isActive: c.isActive,
      sortOrder: c.sortOrder,
    });
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const url = editingId
        ? `/api/admin/support-contacts/${editingId}`
        : '/api/admin/support-contacts';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to save support contact');
      } else {
        setShowModal(false);
        setSuccess(editingId ? 'Support contact updated!' : 'New support contact added!');
        await loadContacts();
      }
    } catch {
      setError('Network error while saving support contact');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (c: SupportContact) => {
    try {
      const res = await fetch(`/api/admin/support-contacts/${c.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      if (res.ok) {
        setContacts((prev) =>
          prev.map((item) => (item.id === c.id ? { ...item, isActive: !c.isActive } : item))
        );
      }
    } catch {
      setError('Could not toggle status');
    }
  };

  const handleDelete = async (c: SupportContact) => {
    if (!confirm(`Delete support contact "${c.name} (${c.department})"?`)) return;

    try {
      const res = await fetch(`/api/admin/support-contacts/${c.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setContacts((prev) => prev.filter((item) => item.id !== c.id));
        setSuccess('Support contact removed.');
      }
    } catch {
      setError('Could not delete contact');
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
      {/* Header + "+" Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Support Contacts &amp; Helpdesks
            </h3>
            <p className="text-xs text-slate-500">
              Add department-wise support names, phone numbers, WhatsApp, and emails without code changes.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Add Support
        </button>
      </div>

      {success && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && !showModal && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Contacts List */}
      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading support contacts...</div>
      ) : contacts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center space-y-2">
          <Headphones className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-slate-700">No Support Contacts Yet</div>
          <p className="text-xs text-slate-500">
            Click <strong>+ Add Support</strong> to add your first helpdesk phone number &amp; email.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contacts.map((c) => (
            <div
              key={c.id}
              className={`rounded-2xl border p-4 transition ${
                c.isActive
                  ? 'border-slate-200 bg-slate-50/60'
                  : 'border-slate-200 bg-slate-100/70 opacity-65'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-blue-100 text-blue-700">
                    {c.department}
                  </span>
                  <h4 className="text-sm font-extrabold text-slate-900 mt-1.5">{c.name}</h4>
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      c.showOnPublic
                        ? 'bg-sky-100 text-sky-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.showOnPublic ? (
                      <>
                        <Globe className="w-3 h-3" /> Public
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" /> Partners Only
                      </>
                    )}
                  </span>
                </div>
              </div>

              <div className="mt-3 space-y-1.5 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="font-semibold">{c.phone}</span>
                </div>
                {c.whatsapp && (
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>WhatsApp: {c.whatsapp}</span>
                  </div>
                )}
                {c.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span className="truncate">{c.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{c.workingHours}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleActive(c)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    c.isActive
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  {c.isActive ? 'Active' : 'Inactive'}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(c)}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-300 transition"
                    title="Edit Contact"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c)}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-300 transition"
                    title="Delete Contact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <h4 className="text-sm font-extrabold">
                {editingId ? 'Edit Support Contact' : 'Add New Support Contact'}
              </h4>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-3.5 text-xs">
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700 font-semibold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Contact Name / Desk *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rahul — Wallet Support"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department *</label>
                  <input
                    required
                    list="mjpay-dept-presets"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="e.g. AEPS & DMT Support"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <datalist id="mjpay-dept-presets">
                    {departmentPresets.map((dept) => (
                      <option key={dept} value={dept} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. +91 98XXXXXXXX"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    WhatsApp Number (Optional)
                  </label>
                  <input
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    placeholder="10-digit WhatsApp number"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Support Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="e.g. support@mjpay.store"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Priority Order (0 = Top)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Working Hours</label>
                <input
                  value={form.workingHours}
                  onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
                  placeholder="Mon–Sat, 9:30 AM – 7:30 PM IST"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.showOnPublic}
                    onChange={(e) => setForm({ ...form, showOnPublic: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  Show on Public Homepage / Login
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  Active Now
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:opacity-60 transition"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Contact' : 'Save Support Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}