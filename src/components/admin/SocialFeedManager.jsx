'use client';
import React, { useState, useEffect, useRef } from 'react';
import {
  FloppyDisk,
  Plus,
  Trash,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  ArrowSquareOut,
  CloudArrowUp,
  X,
} from './AdminIcons';

const PLATFORMS = [
  { id: 'all', label: 'All' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'twitter', label: 'X / Twitter' },
  { id: 'other', label: 'Other' },
];

export default function SocialFeedManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [pasteUrl, setPasteUrl] = useState('');
  const [fetchNote, setFetchNote] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [toast, setToast] = useState(null);
  const [uploadingIdx, setUploadingIdx] = useState(-1);
  const uploadInputRef = useRef(null);
  const pendingIdxRef = useRef(-1);

  const [form, setForm] = useState({
    enabled: true,
    heading: 'Social Media & Community Feed',
    subtitle: 'Latest posts, reels, videos, and student milestones directly from our official channels.',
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
        const res = await fetch('/api/social-feed', { cache: 'no-store' });
        const json = await res.json();
        if (json.success && json.data) setForm((prev) => ({ ...prev, ...json.data }));
      } catch (err) {
        showToast('Failed to load social feed: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleFetchLink = async () => {
    const raw = pasteUrl.trim();
    if (!raw) return showToast('Paste a social media URL first.', 'error');
    setFetching(true);
    setFetchNote('');
    try {
      const res = await fetch('/api/social-feed/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: raw }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        const fetched = { ...json.data, id: `soc-${Date.now()}` };
        setForm((prev) => ({ ...prev, items: [fetched, ...prev.items] }));
        setPasteUrl('');
        setFilterPlatform('all');
        if (json.note) setFetchNote(json.note);
        showToast(`Fetched ${fetched.platform.toUpperCase()} post! Review below and click "Save Social Feed Live".`);
      } else {
        showToast(json.error || 'Could not fetch link', 'error');
      }
    } catch (err) {
      showToast('Fetch error: ' + err.message, 'error');
    } finally {
      setFetching(false);
    }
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

  const handleUploadThumb = async (e) => {
    const file = e.target.files?.[0];
    const idx = pendingIdxRef.current;
    if (!file || idx < 0) return;
    setUploadingIdx(idx);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success && json.url) {
        updateItem(idx, 'imageUrl', json.url);
        showToast('Cover image uploaded!');
      } else {
        showToast(json.error || 'Upload failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingIdx(-1);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/social-feed', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        if (json.data) setForm((prev) => ({ ...prev, ...json.data }));
        showToast(json.message || 'Social Media Feed saved live!');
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
        Loading Social Media Integration...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <input ref={uploadInputRef} type="file" accept="image/*" onChange={handleUploadThumb} className="hidden" />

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

      {/* Top Card */}
      <div className="admin-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Social Media Auto-Fetch &amp; Showcase</h2>
          <p className="text-xs text-slate-500">Paste any Facebook, Instagram, YouTube, LinkedIn, or X link — we auto-detect the platform, fetch title/thumbnail/video embed, and categorize it live.</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/social.html" target="_blank" rel="noopener noreferrer" className="admin-btn-secondary py-2 px-3 text-xs">
            <ArrowSquareOut size={14} />
            <span>Open Social Page</span>
          </a>
          <button type="submit" disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : 'Save Social Feed Live'}</span>
          </button>
        </div>
      </div>

      {/* Paste Link Auto-Fetcher */}
      <div className="admin-card p-5 space-y-3 bg-gradient-to-br from-blue-50/70 to-orange-50/50 border-blue-200/70">
        <label className="admin-label text-slate-800">Paste Any Social Media Link</label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="url"
            value={pasteUrl}
            onChange={(e) => setPasteUrl(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleFetchLink(); } }}
            placeholder="https://www.youtube.com/watch?v=... or https://facebook.com/... or https://instagram.com/..."
            className="admin-input flex-1 bg-white"
          />
          <button type="button" onClick={handleFetchLink} disabled={fetching} className="admin-btn-primary py-2.5 px-5 text-xs whitespace-nowrap">
            {fetching ? <CircleNotch size={15} className="animate-spin" /> : <Plus size={15} weight="bold" />}
            <span>{fetching ? 'Fetching...' : 'Auto-Fetch & Add'}</span>
          </button>
        </div>
        {fetchNote && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
            <strong>Heads up:</strong> {fetchNote}
          </div>
        )}
      </div>

      {/* Platform Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {PLATFORMS.map((p) => {
          const count = p.id === 'all' ? form.items.length : form.items.filter((i) => i.platform === p.id).length;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setFilterPlatform(p.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                filterPlatform === p.id ? 'bg-[#0a1128] text-white border-[#0a1128]' : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {p.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {form.items
          .map((item, idx) => ({ item, idx }))
          .filter(({ item }) => filterPlatform === 'all' || item.platform === filterPlatform)
          .map(({ item, idx }) => (
            <div key={item.id || idx} className={`admin-card p-4 grid grid-cols-1 md:grid-cols-12 gap-4 ${item.enabled === false ? 'opacity-60' : ''}`}>
              <div className="md:col-span-3 space-y-2">
                <div className="h-36 rounded-xl bg-slate-900 overflow-hidden flex items-center justify-center border border-slate-200">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-slate-400">No Cover Image</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => { pendingIdxRef.current = idx; uploadInputRef.current?.click(); }}
                  disabled={uploadingIdx === idx}
                  className="w-full py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  {uploadingIdx === idx ? <CircleNotch size={12} className="animate-spin" /> : <CloudArrowUp size={13} />}
                  <span>Upload Cover</span>
                </button>
              </div>
              <div className="md:col-span-9 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <select value={item.platform || 'other'} onChange={(e) => updateItem(idx, 'platform', e.target.value)} className="admin-input w-36 bg-white py-1.5 text-xs font-bold capitalize">
                      {PLATFORMS.filter((p) => p.id !== 'all').map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                      <input type="checkbox" checked={item.enabled !== false} onChange={(e) => updateItem(idx, 'enabled', e.target.checked)} className="accent-emerald-600" />
                      <span>{item.enabled === false ? 'Hidden' : 'Visible'}</span>
                    </label>
                  </div>
                  <button type="button" onClick={() => removeItem(idx)} className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 cursor-pointer"><Trash size={14} /></button>
                </div>
                <input type="text" value={item.title || ''} onChange={(e) => updateItem(idx, 'title', e.target.value)} className="admin-input font-semibold text-xs" placeholder="Post title" />
                <textarea rows={2} value={item.description || ''} onChange={(e) => updateItem(idx, 'description', e.target.value)} className="admin-input text-xs" placeholder="Caption / description..." />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input type="text" value={item.url || ''} onChange={(e) => updateItem(idx, 'url', e.target.value)} className="admin-input text-[11px]" placeholder="Source Post URL" />
                  <input type="text" value={item.author || ''} onChange={(e) => updateItem(idx, 'author', e.target.value)} className="admin-input text-[11px]" placeholder="Author / Handle" />
                  <input type="date" value={item.postedAt || ''} onChange={(e) => updateItem(idx, 'postedAt', e.target.value)} className="admin-input text-[11px]" />
                </div>
              </div>
            </div>
          ))}
      </div>

      <button type="submit" disabled={saving} className="admin-btn-primary w-full py-3.5 text-sm">
        {saving ? <CircleNotch size={16} className="animate-spin" /> : <FloppyDisk size={16} weight="bold" />}
        <span>{saving ? 'Saving Social Feed...' : 'Save Social Media Feed Live'}</span>
      </button>
    </form>
  );
}
