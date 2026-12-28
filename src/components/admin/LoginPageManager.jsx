'use client';
import React, { useState, useEffect, useRef } from 'react';
import {
  FloppyDisk,
  CloudArrowUp,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  ArrowSquareOut,
  X,
} from './AdminIcons';

export default function LoginPageManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const logoRef = useRef(null);
  const [form, setForm] = useState({
    showLeftPanel: true,
    showLogo: true,
    logoUrl: '/images/We_learn_symbol.png',
    logoSize: 48,
    brandName: 'WeLearn Academy',
    brandSubtitle: 'Management Portal',
    showHeadline: true,
    headlinePrefix: 'Manage courses, cohorts & admissions with',
    headlineHighlight: 'ease.',
    showLeftSubtext: false,
    leftSubtext: '',
    showLeftFooter: true,
    leftFooterLeft: '© 2026 WeLearn Academy',
    leftFooterRight: 'ISO 9001:2015 • EMAX/EK91131',
    leftBgColor: '#0a1128',
    rightBgColor: '#f4f6fb',
    accentColor: '#f95738',
    buttonColor: '#f95738',
    buttonTextColor: '#ffffff',
    showBadge: true,
    badgeText: 'Authorized Staff Sign In',
    cardTitle: 'Welcome back',
    cardSubtitle: 'Enter your assigned username or email and password to continue.',
    usernameLabel: 'Username or Email',
    usernamePlaceholder: 'you@welearn.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    submitLabel: 'Sign In to Dashboard',
    showHelpNote: true,
    helpNote: 'Need an account or password reset? Contact your Super Administrator.',
    showBackLink: true,
    backLinkText: 'Back to WeLearn Public Website',
    backLinkUrl: '/',
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/login-page', { cache: 'no-store' });
        const json = await res.json();
        if (json.success && json.data) setForm((p) => ({ ...p, ...json.data }));
      } catch (err) {
        showToast('Failed to load login page settings: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleUploadLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success && json.url) {
        set('logoUrl', json.url);
        showToast('Logo uploaded! Click Save to publish.');
      } else showToast(json.error || 'Upload failed', 'error');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/login-page', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        if (json.data) setForm((p) => ({ ...p, ...json.data }));
        showToast(json.message || 'Login page saved live!');
      } else showToast(json.error || 'Save failed', 'error');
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
        Loading Login Panel Designer...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {toast && (
        <div
          className={`fixed top-20 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${
            toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)}><X size={13} weight="bold" /></button>
        </div>
      )}

      {/* Top Bar + Live Mini Preview */}
      <div className="admin-card overflow-hidden">
        <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Login Panel Customizer</h2>
            <p className="text-xs text-slate-500">Change any text, logo, color, or show/hide any element on your Admin Login page.</p>
          </div>
          <div className="flex items-center gap-2">
            <a href="/admin/login" target="_blank" rel="noopener noreferrer" className="admin-btn-secondary py-2 px-3 text-xs">
              <ArrowSquareOut size={14} />
              <span>Open Login Page</span>
            </a>
            <button type="submit" disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
              {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
              <span>{saving ? 'Saving...' : 'Save Login Panel Live'}</span>
            </button>
          </div>
        </div>

        {/* Live Miniature Preview */}
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[270px] border-t border-slate-100">
          {form.showLeftPanel && (
            <div className="md:col-span-5 p-6 flex flex-col justify-between text-white" style={{ backgroundColor: form.leftBgColor }}>
              <div className="flex items-center gap-2.5">
                {form.showLogo && (
                  <img src={form.logoUrl} alt="Logo" style={{ width: Math.min(44, form.logoSize * 0.8), height: Math.min(44, form.logoSize * 0.8) }} className="rounded-full bg-white p-0.5 object-contain" />
                )}
                <div>
                  <div className="text-xs font-extrabold">{form.brandName}</div>
                  <div className="text-[9px] uppercase tracking-widest text-slate-400">{form.brandSubtitle}</div>
                </div>
              </div>
              <div className="space-y-1.5 my-5">
                {form.showHeadline && (
                  <div className="text-base font-extrabold leading-snug">
                    {form.headlinePrefix} <span style={{ color: form.accentColor }}>{form.headlineHighlight}</span>
                  </div>
                )}
                {form.showLeftSubtext && form.leftSubtext && (
                  <div className="text-[10px] text-slate-300 leading-relaxed">{form.leftSubtext}</div>
                )}
              </div>
              {form.showLeftFooter ? (
                <div className="flex justify-between text-[9px] text-slate-400 gap-2">
                  <span>{form.leftFooterLeft}</span>
                  <span>{form.leftFooterRight}</span>
                </div>
              ) : <div />}
            </div>
          )}

          <div className={`${form.showLeftPanel ? 'md:col-span-7' : 'md:col-span-12'} p-6 flex flex-col items-center justify-center gap-3`} style={{ backgroundColor: form.rightBgColor }}>
            <div className="w-full max-w-[270px] bg-white rounded-2xl p-5 shadow-md border border-slate-200/80 space-y-2.5">
              {form.showBadge && (
                <div className="inline-block px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[9px] font-bold text-orange-700">{form.badgeText}</div>
              )}
              <div className="text-sm font-extrabold text-slate-900">{form.cardTitle}</div>
              <div className="text-[10px] text-slate-500 leading-snug">{form.cardSubtitle}</div>
              <div className="space-y-1.5 pt-1">
                <div className="text-[8px] font-bold uppercase text-slate-500">{form.usernameLabel}</div>
                <div className="h-7 rounded-lg bg-slate-100 border border-slate-200 px-2 flex items-center text-[9px] text-slate-400">{form.usernamePlaceholder}</div>
                <div className="text-[8px] font-bold uppercase text-slate-500">{form.passwordLabel}</div>
                <div className="h-7 rounded-lg bg-slate-100 border border-slate-200 px-2 flex items-center text-[9px] text-slate-400">{form.passwordPlaceholder}</div>
              </div>
              <div className="h-8 rounded-lg flex items-center justify-center text-[10px] font-bold shadow" style={{ backgroundColor: form.buttonColor, color: form.buttonTextColor }}>
                {form.submitLabel}
              </div>
              {form.showHelpNote && (
                <div className="text-[8px] text-slate-400 text-center pt-1 border-t border-slate-100">{form.helpNote}</div>
              )}
            </div>
            {form.showBackLink && (
              <div className="text-[10px] font-semibold text-slate-600">← {form.backLinkText}</div>
            )}
          </div>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Brand Panel Controls */}
        <div className="admin-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Left Brand Panel</h3>
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input type="checkbox" checked={form.showLeftPanel} onChange={(e) => set('showLeftPanel', e.target.checked)} className="accent-emerald-600" />
              <span>{form.showLeftPanel ? 'Visible' : 'Hidden'}</span>
            </label>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input type="checkbox" checked={form.showLogo} onChange={(e) => set('showLogo', e.target.checked)} className="accent-[#f95738]" />
                <span>Show Circular Logo</span>
              </label>
              <div>
                <input ref={logoRef} type="file" accept="image/*" onChange={handleUploadLogo} className="hidden" />
                <button type="button" onClick={() => logoRef.current?.click()} disabled={uploading} className="px-2.5 py-1 rounded-lg bg-[#0a1128] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                  {uploading ? <CircleNotch size={12} className="animate-spin" /> : <CloudArrowUp size={13} />}
                  <span>Upload</span>
                </button>
              </div>
            </div>
            <input type="text" value={form.logoUrl} onChange={(e) => set('logoUrl', e.target.value)} className="admin-input text-xs" />
            <div>
              <div className="flex justify-between text-[10px] font-bold text-slate-600 mb-1"><span>Logo Size</span><span className="font-mono">{form.logoSize}px</span></div>
              <input type="range" min="28" max="88" value={form.logoSize} onChange={(e) => set('logoSize', Number(e.target.value))} className="w-full accent-[#f95738]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="admin-label">Brand Name</label><input type="text" value={form.brandName} onChange={(e) => set('brandName', e.target.value)} className="admin-input" /></div>
            <div><label className="admin-label">Subtitle</label><input type="text" value={form.brandSubtitle} onChange={(e) => set('brandSubtitle', e.target.value)} className="admin-input" /></div>
          </div>

          <div className="space-y-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input type="checkbox" checked={form.showHeadline} onChange={(e) => set('showHeadline', e.target.checked)} className="accent-[#f95738]" />
              <span>Show Headline</span>
            </label>
            <input type="text" value={form.headlinePrefix} onChange={(e) => set('headlinePrefix', e.target.value)} className="admin-input" placeholder="Main headline text" />
            <input type="text" value={form.headlineHighlight} onChange={(e) => set('headlineHighlight', e.target.value)} className="admin-input" placeholder="Highlighted word" />
          </div>

          <div className="space-y-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input type="checkbox" checked={form.showLeftSubtext} onChange={(e) => set('showLeftSubtext', e.target.checked)} className="accent-[#f95738]" />
              <span>Show Subtext Below Headline</span>
            </label>
            <textarea rows={2} value={form.leftSubtext} onChange={(e) => set('leftSubtext', e.target.value)} className="admin-input text-xs" />
          </div>

          <div className="space-y-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input type="checkbox" checked={form.showLeftFooter} onChange={(e) => set('showLeftFooter', e.target.checked)} className="accent-[#f95738]" />
              <span>Show Bottom Copyright &amp; Code</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input type="text" value={form.leftFooterLeft} onChange={(e) => set('leftFooterLeft', e.target.value)} className="admin-input text-xs" />
              <input type="text" value={form.leftFooterRight} onChange={(e) => set('leftFooterRight', e.target.value)} className="admin-input text-xs" />
            </div>
          </div>
        </div>

        {/* Right Form Card & Colors */}
        <div className="admin-card p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900">Sign-In Card &amp; Colors</h3>

          <div className="space-y-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input type="checkbox" checked={form.showBadge} onChange={(e) => set('showBadge', e.target.checked)} className="accent-[#f95738]" />
              <span>Show Top Badge</span>
            </label>
            <input type="text" value={form.badgeText} onChange={(e) => set('badgeText', e.target.value)} className="admin-input text-xs" />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div><label className="admin-label">Card Heading</label><input type="text" value={form.cardTitle} onChange={(e) => set('cardTitle', e.target.value)} className="admin-input font-semibold" /></div>
            <div><label className="admin-label">Card Subtitle</label><input type="text" value={form.cardSubtitle} onChange={(e) => set('cardSubtitle', e.target.value)} className="admin-input text-xs" /></div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="admin-label">Username Label</label><input type="text" value={form.usernameLabel} onChange={(e) => set('usernameLabel', e.target.value)} className="admin-input text-xs" /></div>
            <div><label className="admin-label">Placeholder</label><input type="text" value={form.usernamePlaceholder} onChange={(e) => set('usernamePlaceholder', e.target.value)} className="admin-input text-xs" /></div>
            <div><label className="admin-label">Password Label</label><input type="text" value={form.passwordLabel} onChange={(e) => set('passwordLabel', e.target.value)} className="admin-input text-xs" /></div>
            <div><label className="admin-label">Placeholder</label><input type="text" value={form.passwordPlaceholder} onChange={(e) => set('passwordPlaceholder', e.target.value)} className="admin-input text-xs" /></div>
          </div>

          <div><label className="admin-label">Sign-In Button Text</label><input type="text" value={form.submitLabel} onChange={(e) => set('submitLabel', e.target.value)} className="admin-input font-semibold" /></div>

          <div className="space-y-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input type="checkbox" checked={form.showHelpNote} onChange={(e) => set('showHelpNote', e.target.checked)} className="accent-[#f95738]" />
              <span>Show Help / Reset Note</span>
            </label>
            <input type="text" value={form.helpNote} onChange={(e) => set('helpNote', e.target.value)} className="admin-input text-xs" />
          </div>

          <div className="space-y-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input type="checkbox" checked={form.showBackLink} onChange={(e) => set('showBackLink', e.target.checked)} className="accent-[#f95738]" />
              <span>Show &ldquo;Back to Website&rdquo; Link</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input type="text" value={form.backLinkText} onChange={(e) => set('backLinkText', e.target.value)} className="admin-input text-xs" />
              <input type="text" value={form.backLinkUrl} onChange={(e) => set('backLinkUrl', e.target.value)} className="admin-input text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
            {[
              { key: 'leftBgColor', label: 'Left BG' },
              { key: 'rightBgColor', label: 'Right BG' },
              { key: 'accentColor', label: 'Highlight' },
              { key: 'buttonColor', label: 'Button BG' },
              { key: 'buttonTextColor', label: 'Button Text' },
            ].map((c) => (
              <div key={c.key} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
                <input type="color" value={form[c.key]} onChange={(e) => set(c.key, e.target.value)} className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-slate-700 truncate">{c.label}</div>
                  <div className="text-[9px] font-mono text-slate-400">{form[c.key]}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button type="submit" disabled={saving} className="admin-btn-primary w-full py-3.5 text-sm">
        {saving ? <CircleNotch size={16} className="animate-spin" /> : <FloppyDisk size={16} weight="bold" />}
        <span>{saving ? 'Publishing...' : 'Save & Publish Login Panel Live'}</span>
      </button>
    </form>
  );
}
