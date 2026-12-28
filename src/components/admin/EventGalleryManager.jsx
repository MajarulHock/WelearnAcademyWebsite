'use client';
import React, { useState, useEffect, useRef } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  CloudArrowUp,
  Plus,
  Trash,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  ArrowSquareOut,
  X,
} from './AdminIcons';

function formatBytes(bytes) {
  const b = Number(bytes) || 0;
  if (b === 0) return '—';
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${Math.round(b / 1024)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

export default function EventGalleryManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadStats, setUploadStats] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [defaultCat, setDefaultCat] = useState('Events');
  const [toast, setToast] = useState(null);
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    heading: 'Event & Campus Photo Gallery',
    subtitle: 'Moments from our awards, workshops, dedicated 1:1 labs, placements, and student celebrations.',
    categories: ['Events', 'Campus Labs', 'Awards', 'Workshops', 'Placements', 'Student Life'],
    items: [],
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/gallery', { cache: 'no-store' });
        const json = await res.json();
        if (json.success && json.data) {
          setForm((prev) => ({ ...prev, ...json.data }));
          if (json.data.categories?.[0]) setDefaultCat(json.data.categories[0]);
        }
      } catch (err) {
        showToast('Failed to load gallery: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('files', f));
      const res = await fetch('/api/gallery/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const today = new Date().toISOString().split('T')[0];
        const newItems = json.data.map((u, idx) => ({
          id: `gal-${Date.now()}-${idx}`,
          title: u.title || 'Event Photo',
          caption: '',
          category: defaultCat || form.categories[0] || 'Events',
          imageUrl: u.url,
          eventDate: today,
          orientation: u.orientation || 'landscape',
          sizeBytes: u.compressedSize || 0,
          width: u.width || 0,
          height: u.height || 0,
          enabled: true,
        }));
        setForm((prev) => ({ ...prev, items: [...newItems, ...prev.items] }));
        setUploadStats(json.data);
        showToast(`Uploaded & compressed ${json.data.length} photo(s) under 1 MB! Click "Save Gallery Live".`);
        if (json.errors?.length) showToast(`Skipped: ${json.errors[0]}`, 'error');
      } else {
        showToast(json.error || 'Upload failed', 'error');
      }
    } catch (err) {
      showToast('Upload error: ' + err.message, 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const addCategory = () => {
    const clean = newCategory.trim();
    if (!clean) return;
    if (!form.categories.includes(clean)) {
      setForm((prev) => ({ ...prev, categories: [...prev.categories, clean] }));
      setDefaultCat(clean);
    }
    setNewCategory('');
  };

  const removeCategory = (cat) => {
    setForm((prev) => ({ ...prev, categories: prev.categories.filter((c) => c !== cat) }));
  };

  const updateItem = (idx, key, val) => {
    setForm((prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, items: next };
    });
  };

  const removeItem = (idx) => {
    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }));
  };

  const moveItem = (idx, dir) => {
    setForm((prev) => {
      const t = idx + dir;
      if (t < 0 || t >= prev.items.length) return prev;
      const next = [...prev.items];
      [next[idx], next[t]] = [next[t], next[idx]];
      return { ...prev, items: next };
    });
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/gallery', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        if (json.data) setForm((prev) => ({ ...prev, ...json.data }));
        showToast(json.message || 'Event Gallery published live!');
      } else {
        showToast(json.error || 'Save failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-card p-12 text-center text-slate-400 text-xs">
        <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
        Loading Event Photo Gallery Manager...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {toast && (
        <div
          className={`fixed top-20 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${
            toast.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} className="ml-1 opacity-60 hover:opacity-100"><X size={13} weight="bold" /></button>
        </div>
      )}

      {/* Header Action Card */}
      <div className="admin-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Event Photo Gallery Manager</h2>
          <p className="text-xs text-slate-500">Upload portrait, landscape, or square photos. Automatically optimized to crisp WebP under 500 KB – 1 MB with zero cropping.</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/gallery.html" target="_blank" rel="noopener noreferrer" className="admin-btn-secondary py-2 px-3 text-xs">
            <ArrowSquareOut size={14} />
            <span>Open Gallery Page</span>
          </a>
          <button type="submit" disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : 'Save Gallery Live'}</span>
          </button>
        </div>
      </div>

      {/* Drag & Drop Multi-Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); uploadFiles(e.dataTransfer.files); }}
        className={`admin-card p-6 border-2 border-dashed text-center transition-all ${
          dragOver ? 'border-[#f95738] bg-orange-50/70' : 'border-slate-300 bg-slate-50/70'
        }`}
      >
        <input ref={fileRef} type="file" multiple accept="image/*" onChange={(e) => uploadFiles(e.target.files)} className="hidden" />
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 text-[#f95738] flex items-center justify-center">
            {uploading ? <CircleNotch size={24} className="animate-spin" /> : <CloudArrowUp size={26} weight="bold" />}
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              {uploading ? 'Optimizing & compressing photos...' : 'Drop Event Photos Here or Click to Upload'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Accepts PNG, JPG, WEBP, GIF, AVIF, HEIC (portrait, landscape, or square). Automatically compressed under 1 MB (target ~500 KB).
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <select value={defaultCat} onChange={(e) => setDefaultCat(e.target.value)} className="admin-input w-44 bg-white py-2 text-xs">
              {form.categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="admin-btn-primary py-2 px-5 text-xs">
              <CloudArrowUp size={15} weight="bold" />
              <span>{uploading ? 'Processing...' : 'Select Photos'}</span>
            </button>
          </div>
        </div>

        {uploadStats.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-left">
            {uploadStats.map((s, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-white border border-emerald-200 text-[11px]">
                <div className="font-bold text-slate-800 truncate">{s.title}</div>
                <div className="text-emerald-700 font-semibold">
                  {formatBytes(s.originalSize)} → {formatBytes(s.compressedSize)} ({s.savingsPercent}% saved)
                </div>
                <div className="text-[10px] text-slate-400">
                  {s.width}×{s.height} · {s.orientation} · {s.mode}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Page Heading & Categories */}
      <div className="admin-card p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="admin-label">Gallery Page Heading</label>
            <input type="text" value={form.heading} onChange={(e) => setForm((p) => ({ ...p, heading: e.target.value }))} className="admin-input font-semibold" />
          </div>
          <div>
            <label className="admin-label">Gallery Page Subtitle</label>
            <input type="text" value={form.subtitle} onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))} className="admin-input" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="admin-label">Event Categories</label>
          <div className="flex flex-wrap items-center gap-2">
            {form.categories.map((cat) => (
              <span key={cat} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
                <span>{cat}</span>
                <button type="button" onClick={() => removeCategory(cat)} className="text-slate-400 hover:text-rose-500 cursor-pointer">×</button>
              </span>
            ))}
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCategory(); } }}
                className="admin-input w-40 py-1.5 text-xs"
                placeholder="Add category..."
              />
              <button type="button" onClick={addCategory} className="px-3 py-1.5 rounded-lg bg-[#0a1128] text-white text-xs font-bold cursor-pointer"><Plus size={13} weight="bold" /></button>
            </div>
          </div>
        </div>
      </div>

      {/* Photos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {form.items.map((item, idx) => (
          <div key={item.id || idx} className={`admin-card overflow-hidden flex flex-col ${item.enabled === false ? 'opacity-60' : ''}`}>
            <div className="relative h-48 bg-slate-900 flex items-center justify-center overflow-hidden">
              <img src={item.imageUrl} alt={item.title} className="max-h-full max-w-full object-contain" />
              <div className="absolute top-2 left-2 flex gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold uppercase">{item.orientation || 'photo'}</span>
                {item.sizeBytes > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-600/90 text-white text-[10px] font-bold">{formatBytes(item.sizeBytes)}</span>
                )}
              </div>
              <div className="absolute top-2 right-2 flex gap-1">
                <button type="button" onClick={() => moveItem(idx, -1)} disabled={idx === 0} className="w-7 h-7 rounded-lg bg-black/70 text-white text-xs font-bold disabled:opacity-40 cursor-pointer">↑</button>
                <button type="button" onClick={() => moveItem(idx, 1)} disabled={idx === form.items.length - 1} className="w-7 h-7 rounded-lg bg-black/70 text-white text-xs font-bold disabled:opacity-40 cursor-pointer">↓</button>
                <button type="button" onClick={() => removeItem(idx)} className="w-7 h-7 rounded-lg bg-rose-600 text-white flex items-center justify-center cursor-pointer"><Trash size={13} /></button>
              </div>
            </div>
            <div className="p-4 space-y-2.5 flex-1">
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={item.enabled !== false} onChange={(e) => updateItem(idx, 'enabled', e.target.checked)} className="accent-emerald-600" />
                  <span>{item.enabled === false ? 'Hidden' : 'Visible'}</span>
                </label>
                <input type="date" value={item.eventDate || ''} onChange={(e) => updateItem(idx, 'eventDate', e.target.value)} className="admin-input w-36 py-1 text-[11px]" />
              </div>
              <input type="text" value={item.title || ''} onChange={(e) => updateItem(idx, 'title', e.target.value)} className="admin-input font-semibold text-xs" placeholder="Photo title" />
              <select value={item.category || 'Events'} onChange={(e) => updateItem(idx, 'category', e.target.value)} className="admin-input bg-white text-xs">
                {form.categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <textarea rows={2} value={item.caption || ''} onChange={(e) => updateItem(idx, 'caption', e.target.value)} className="admin-input text-xs" placeholder="Optional caption..." />
            </div>
          </div>
        ))}
      </div>

      {form.items.length > 0 && (
        <button type="submit" disabled={saving} className="admin-btn-primary w-full py-3.5 text-sm">
          {saving ? <CircleNotch size={16} className="animate-spin" /> : <FloppyDisk size={16} weight="bold" />}
          <span>{saving ? 'Saving Gallery...' : `Save & Publish ${form.items.length} Gallery Photo(s) Live`}</span>
        </button>
      )}
    </form>
  );
}
