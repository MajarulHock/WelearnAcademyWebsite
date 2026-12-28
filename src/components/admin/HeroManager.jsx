'use client';
import React, { useState, useEffect, useRef } from 'react';
import { FloppyDisk, Plus, Trash, CloudArrowUp, CheckCircle, WarningCircle, CircleNotch, X } from './AdminIcons';

export default function HeroManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [slides, setSlides] = useState([]);
  const [toast, setToast] = useState(null);
  const [uploadingIdx, setUploadingIdx] = useState(-1);
  const fileRef = useRef(null);
  const targetIdxRef = useRef(-1);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    fetch('/api/hero', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => { if (json.success && Array.isArray(json.data)) setSlides(json.data); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const addSlide = () => setSlides((p) => [...p, { id: `hero-${Date.now()}`, badge: 'NEW BATCH 2026', headline: 'Your Headline Here', subtitle: '', imageUrl: '/images/hero_banner2.png', ctaLabel: 'Explore Programs', ctaUrl: '/courses.html', secondaryLabel: 'Book Free Demo', enabled: true }]);
  const update = (i, k, v) => setSlides((p) => { const n = [...p]; n[i] = { ...n[i], [k]: v }; return n; });
  const remove = (i) => setSlides((p) => p.filter((_, idx) => idx !== i));

  const uploadImg = async (e) => {
    const file = e.target.files?.[0];
    const i = targetIdxRef.current;
    if (!file || i < 0) return;
    setUploadingIdx(i);
    try {
      const fd = new FormData(); fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success && json.url) { update(i, 'imageUrl', json.url); showToast('Banner uploaded!'); }
      else showToast(json.error || 'Upload failed', 'error');
    } catch (err) { showToast(err.message, 'error'); }
    finally { setUploadingIdx(-1); e.target.value = ''; }
  };

  const save = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/hero', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slides }) });
      const json = await res.json();
      if (json.success) { setSlides(json.data || slides); showToast(json.message); }
      else showToast(json.error || 'Save failed', 'error');
    } catch (err) { showToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-card p-12 text-center text-xs text-slate-400"><CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />Loading Hero Banners...</div>;

  return (
    <form onSubmit={save} className="space-y-5">
      <input ref={fileRef} type="file" accept="image/*" onChange={uploadImg} className="hidden" />
      {toast && (
        <div className={`fixed top-20 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)}><X size={13} weight="bold" /></button>
        </div>
      )}

      <div className="admin-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Hero Banner &amp; Slides Manager</h2>
          <p className="text-xs text-slate-500">Manage homepage hero slides, headlines, CTA buttons, and banner images graphically.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={addSlide} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0a1128] text-white text-xs font-bold cursor-pointer"><Plus size={14} weight="bold" />Add Slide</button>
          <button type="submit" disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : 'Save Hero Slides'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {slides.map((s, i) => (
          <div key={s.id || i} className="admin-card p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4 space-y-2">
              <div className="h-36 rounded-xl bg-slate-900 overflow-hidden"><img src={s.imageUrl} alt={s.headline} className="w-full h-full object-cover" /></div>
              <button type="button" onClick={() => { targetIdxRef.current = i; fileRef.current?.click(); }} disabled={uploadingIdx === i} className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                {uploadingIdx === i ? <CircleNotch size={13} className="animate-spin" /> : <CloudArrowUp size={14} />}
                <span>Upload Banner</span>
              </button>
            </div>
            <div className="md:col-span-8 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                  <input type="checkbox" checked={s.enabled !== false} onChange={(e) => update(i, 'enabled', e.target.checked)} className="accent-emerald-600" />
                  <span>Slide #{i + 1} · {s.enabled === false ? 'Hidden' : 'Active'}</span>
                </label>
                <button type="button" onClick={() => remove(i)} className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 cursor-pointer"><Trash size={14} /></button>
              </div>
              <input type="text" value={s.badge || ''} onChange={(e) => update(i, 'badge', e.target.value)} className="admin-input text-xs" placeholder="Badge text" />
              <input type="text" value={s.headline || ''} onChange={(e) => update(i, 'headline', e.target.value)} className="admin-input font-semibold text-sm" placeholder="Headline" />
              <textarea rows={2} value={s.subtitle || ''} onChange={(e) => update(i, 'subtitle', e.target.value)} className="admin-input text-xs" placeholder="Subtitle" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input type="text" value={s.ctaLabel || ''} onChange={(e) => update(i, 'ctaLabel', e.target.value)} className="admin-input text-xs" placeholder="Primary CTA Label" />
                <input type="text" value={s.ctaUrl || ''} onChange={(e) => update(i, 'ctaUrl', e.target.value)} className="admin-input text-xs" placeholder="/courses.html" />
                <input type="text" value={s.secondaryLabel || ''} onChange={(e) => update(i, 'secondaryLabel', e.target.value)} className="admin-input text-xs" placeholder="Secondary Button" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </form>
  );
}
