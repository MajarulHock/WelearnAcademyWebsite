'use client';
import React, { useState, useEffect } from 'react';
import {
  FloppyDisk,
  Plus,
  Trash,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  ArrowSquareOut,
  X,
} from './AdminIcons';

const ICON_PRESETS = ['🤖', '📊', '💻', '📈', '🚀', '🖥️', '⚡', '🔥', '🌟', '👔', '🎨', '📱', '🔐', '🧠', '📘', '🎓'];

export default function CategoriesManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState([]);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('📘');
  const [newDesc, setNewDesc] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/categories', { cache: 'no-store' });
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) setItems(json.data);
      } catch (err) {
        showToast('Failed to load categories: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = async (nextItems, msg) => {
    setSaving(true);
    try {
      const res = await fetch('/api/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: nextItems }),
      });
      const json = await res.json();
      if (json.success) {
        setItems(json.data || nextItems);
        showToast(msg || json.message || 'Categories saved!');
      } else showToast(json.error || 'Failed to save', 'error');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    if (items.some((i) => i.name.toLowerCase() === clean.toLowerCase())) {
      return showToast('That category already exists.', 'error');
    }
    const next = [
      ...items,
      { id: `cat-${Date.now()}`, name: clean, icon: newIcon || '📘', description: newDesc.trim(), enabled: true },
    ];
    setNewName('');
    setNewDesc('');
    setNewIcon('📘');
    await persist(next, `Category "${clean}" created & live!`);
  };

  const updateItem = (idx, key, val) => {
    setItems((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [key]: val };
      return next;
    });
  };

  const moveItem = (idx, dir) => {
    setItems((prev) => {
      const t = idx + dir;
      if (t < 0 || t >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[t]] = [next[t], next[idx]];
      return next;
    });
  };

  const removeItem = async (idx) => {
    const removed = items[idx]?.name;
    const next = items.filter((_, i) => i !== idx);
    await persist(next, `Removed "${removed}".`);
  };

  if (loading) {
    return (
      <div className="admin-card p-12 text-center text-slate-400 text-xs">
        <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
        Loading Course Categories...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {toast && (
        <div className={`fixed top-20 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)}><X size={13} weight="bold" /></button>
        </div>
      )}

      {/* Header */}
      <div className="admin-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Course Categories Manager</h2>
          <p className="text-xs text-slate-500">Create, edit, reorder, hide, or delete categories. Changes sync automatically to <strong>Admin → Courses</strong> and the public <strong>Courses Catalog</strong> filters.</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/courses.html" target="_blank" rel="noopener noreferrer" className="admin-btn-secondary py-2 px-3 text-xs">
            <ArrowSquareOut size={14} />
            <span>Open Courses Page</span>
          </a>
          <button type="button" onClick={() => persist(items)} disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Add New Category Card */}
      <form onSubmit={handleAdd} className="admin-card p-5 space-y-3 bg-gradient-to-br from-orange-50/60 to-amber-50/40 border-orange-200/70">
        <h3 className="text-sm font-extrabold text-slate-900">Create New Category</h3>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-2">
            <label className="admin-label">Icon</label>
            <input type="text" value={newIcon} onChange={(e) => setNewIcon(e.target.value)} className="admin-input bg-white text-center text-base" maxLength={8} />
          </div>
          <div className="sm:col-span-4">
            <label className="admin-label">Category Name *</label>
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} required className="admin-input bg-white font-semibold" placeholder="e.g. Graphic Design & Video" maxLength={60} />
          </div>
          <div className="sm:col-span-4">
            <label className="admin-label">Short Description</label>
            <input type="text" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="admin-input bg-white" placeholder="Optional description" maxLength={140} />
          </div>
          <div className="sm:col-span-2 flex items-end">
            <button type="submit" disabled={saving} className="admin-btn-primary w-full py-2.5 text-xs">
              <Plus size={14} weight="bold" />
              <span>Create</span>
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 pt-0.5">
          {ICON_PRESETS.map((em) => (
            <button key={em} type="button" onClick={() => setNewIcon(em)} className={`w-7 h-7 rounded-lg text-sm border cursor-pointer ${newIcon === em ? 'bg-orange-100 border-[#f95738]' : 'bg-white border-slate-200'}`}>{em}</button>
          ))}
        </div>
      </form>

      {/* Existing Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((cat, idx) => (
          <div key={cat.id || idx} className={`admin-card p-4 space-y-2.5 ${cat.enabled === false ? 'opacity-60' : ''}`}>
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={cat.enabled !== false} onChange={(e) => updateItem(idx, 'enabled', e.target.checked)} className="accent-emerald-600" />
                <span>{cat.enabled === false ? 'Hidden' : 'Visible'}</span>
              </label>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => moveItem(idx, -1)} disabled={idx === 0} className="px-2 py-1 rounded-lg bg-slate-100 text-xs font-bold disabled:opacity-40 cursor-pointer">↑</button>
                <button type="button" onClick={() => moveItem(idx, 1)} disabled={idx === items.length - 1} className="px-2 py-1 rounded-lg bg-slate-100 text-xs font-bold disabled:opacity-40 cursor-pointer">↓</button>
                <button type="button" onClick={() => removeItem(idx)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 cursor-pointer"><Trash size={13} /></button>
              </div>
            </div>
            <div className="flex gap-2">
              <input type="text" value={cat.icon || ''} onChange={(e) => updateItem(idx, 'icon', e.target.value)} className="admin-input w-14 text-center text-base" maxLength={8} />
              <input type="text" value={cat.name || ''} onChange={(e) => updateItem(idx, 'name', e.target.value)} className="admin-input flex-1 font-semibold text-xs" maxLength={60} />
            </div>
            <input type="text" value={cat.description || ''} onChange={(e) => updateItem(idx, 'description', e.target.value)} className="admin-input text-xs" placeholder="Short description" maxLength={140} />
          </div>
        ))}
      </div>
    </div>
  );
}
