'use client';
import React, { useState, useEffect } from 'react';
import { FloppyDisk, CheckCircle, WarningCircle, CircleNotch, ArrowSquareOut, X } from './AdminIcons';

const PAGE_LABELS = [
  { key: 'home', label: 'Home Page (/)' },
  { key: 'courses', label: 'Courses Catalog (/courses.html)' },
  { key: 'contact', label: 'Contact Page (/contact.html)' },
  { key: 'gallery', label: 'Event Gallery (/gallery.html)' },
  { key: 'social', label: 'Social Media Feed (/social.html)' },
  { key: 'verify', label: 'Certificate Verify (/verify.html)' },
];

export default function SeoManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [activePage, setActivePage] = useState('home');
  const [form, setForm] = useState({
    siteUrl: 'https://welearnacademy.in',
    siteName: 'WeLearn Academy',
    defaultOgImage: '/images/hero_banner2.png',
    googleAnalyticsId: '',
    metaPixelId: '',
    googleVerification: '',
    allowIndexing: true,
    pages: {},
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    fetch('/api/seo', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => { if (json.success && json.data) setForm((p) => ({ ...p, ...json.data })); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const setPageField = (key, field, value) => {
    setForm((p) => ({
      ...p,
      pages: { ...p.pages, [key]: { ...(p.pages?.[key] || {}), [field]: value } },
    }));
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/seo', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await res.json();
      if (json.success) { setForm((p) => ({ ...p, ...json.data })); showToast(json.message); }
      else showToast(json.error || 'Save failed', 'error');
    } catch (err) { showToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-card p-12 text-center text-xs text-slate-400"><CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />Loading SEO &amp; Sitemap Manager...</div>;

  const pageMeta = form.pages?.[activePage] || {};

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {toast && (
        <div className={`fixed top-20 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)}><X size={13} weight="bold" /></button>
        </div>
      )}

      <div className="admin-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">SEO, Meta Tags, Analytics &amp; Sitemap</h2>
          <p className="text-xs text-slate-500">Control Google search snippets, Open Graph share cards, GA4, Meta Pixel, and your live dynamic sitemap.xml.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="admin-btn-secondary py-2 px-3 text-xs"><ArrowSquareOut size={14} /><span>sitemap.xml</span></a>
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="admin-btn-secondary py-2 px-3 text-xs"><ArrowSquareOut size={14} /><span>robots.txt</span></a>
          <button type="submit" disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : 'Save SEO Live'}</span>
          </button>
        </div>
      </div>

      {/* Global Settings */}
      <div className="admin-card p-5 space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900">Global Site &amp; Tracking Settings</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div><label className="admin-label">Canonical Site URL (for sitemap.xml)</label><input type="url" value={form.siteUrl} onChange={(e) => setForm((p) => ({ ...p, siteUrl: e.target.value }))} className="admin-input" placeholder="https://welearnacademy.in" /></div>
          <div><label className="admin-label">Site Brand Name</label><input type="text" value={form.siteName} onChange={(e) => setForm((p) => ({ ...p, siteName: e.target.value }))} className="admin-input" /></div>
          <div><label className="admin-label">Default OG Share Image</label><input type="text" value={form.defaultOgImage} onChange={(e) => setForm((p) => ({ ...p, defaultOgImage: e.target.value }))} className="admin-input" /></div>
          <div><label className="admin-label">Google Analytics ID (GA4)</label><input type="text" value={form.googleAnalyticsId} onChange={(e) => setForm((p) => ({ ...p, googleAnalyticsId: e.target.value }))} className="admin-input font-mono text-xs" placeholder="G-XXXXXXXXXX" /></div>
          <div><label className="admin-label">Meta / Facebook Pixel ID</label><input type="text" value={form.metaPixelId} onChange={(e) => setForm((p) => ({ ...p, metaPixelId: e.target.value }))} className="admin-input font-mono text-xs" placeholder="123456789012345" /></div>
          <div><label className="admin-label">Google Search Console Code</label><input type="text" value={form.googleVerification} onChange={(e) => setForm((p) => ({ ...p, googleVerification: e.target.value }))} className="admin-input font-mono text-xs" placeholder="Verification token" /></div>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
          <input type="checkbox" checked={Boolean(form.allowIndexing)} onChange={(e) => setForm((p) => ({ ...p, allowIndexing: e.target.checked }))} className="accent-emerald-600" />
          <span>Allow search engines (Google, Bing) to index my website</span>
        </label>
      </div>

      {/* Per-Page Meta Tags */}
      <div className="admin-card p-5 space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900">Per-Page Meta Tags &amp; Google Preview</h3>
        <div className="flex flex-wrap gap-2">
          {PAGE_LABELS.map((pl) => (
            <button key={pl.key} type="button" onClick={() => setActivePage(pl.key)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${activePage === pl.key ? 'bg-[#0a1128] text-white border-[#0a1128]' : 'bg-white text-slate-600 border-slate-200'}`}>
              {pl.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div><label className="admin-label">Page Title ({(pageMeta.title || '').length}/120)</label><input type="text" value={pageMeta.title || ''} onChange={(e) => setPageField(activePage, 'title', e.target.value)} className="admin-input font-semibold" maxLength={120} /></div>
            <div><label className="admin-label">Meta Description ({(pageMeta.description || '').length}/320)</label><textarea rows={3} value={pageMeta.description || ''} onChange={(e) => setPageField(activePage, 'description', e.target.value)} className="admin-input text-xs" maxLength={320} /></div>
            <div><label className="admin-label">Keywords (comma separated)</label><input type="text" value={pageMeta.keywords || ''} onChange={(e) => setPageField(activePage, 'keywords', e.target.value)} className="admin-input text-xs" /></div>
            <div><label className="admin-label">Social Share Image (OG Image)</label><input type="text" value={pageMeta.ogImage || ''} onChange={(e) => setPageField(activePage, 'ogImage', e.target.value)} className="admin-input text-xs" /></div>
          </div>

          <div className="lg:col-span-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Google Search Preview</div>
            <div className="text-[11px] text-emerald-700 truncate">{form.siteUrl}{activePage === 'home' ? '/' : `/${activePage}.html`}</div>
            <div className="text-base font-semibold text-blue-700 leading-snug">{pageMeta.title || form.siteName}</div>
            <div className="text-xs text-slate-600 leading-relaxed line-clamp-3">{pageMeta.description}</div>
          </div>
        </div>
      </div>

      <button type="submit" disabled={saving} className="admin-btn-primary w-full py-3.5 text-sm">
        {saving ? <CircleNotch size={16} className="animate-spin" /> : <FloppyDisk size={16} weight="bold" />}
        <span>{saving ? 'Saving...' : 'Save All SEO & Sitemap Settings Live'}</span>
      </button>
    </form>
  );
}
