'use client';
import React, { useState, useEffect, useRef } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  CloudArrowUp,
  ArrowSquareOut,
  Trash,
  X,
} from './AdminIcons';

const TYPE_OPTIONS = [
  {
    id: 'both',
    label: 'Image + Text',
    desc: 'Banner image with headline, message & button',
    icon: FLUENT_ICONS.design || FLUENT_ICONS.designer,
  },
  {
    id: 'image',
    label: 'Image Only',
    desc: 'Clean poster popup with optional clickable link',
    icon: FLUENT_ICONS.image,
  },
  {
    id: 'text',
    label: 'Text Only',
    desc: 'Bold notice card with headline, text & button',
    icon: FLUENT_ICONS.content,
  },
];

const TRIGGER_OPTIONS = [
  {
    id: 'on_enter',
    label: 'On Enter',
    desc: 'Show once when a visitor opens the website',
    icon: FLUENT_ICONS.globe,
  },
  {
    id: 'interval',
    label: 'Time Interval',
    desc: 'Repeat automatically every X seconds/minutes/hours',
    icon: FLUENT_ICONS.clock,
  },
  {
    id: 'both',
    label: 'Both',
    desc: 'Show on enter AND repeat on the timer',
    icon: FLUENT_ICONS.target,
  },
];

const PAGE_OPTIONS = [
  { id: 'all', label: 'All Pages' },
  { id: 'home', label: 'Home' },
  { id: 'courses', label: 'Courses' },
  { id: 'course', label: 'Course Details' },
  { id: 'contact', label: 'Contact' },
];

export default function AnnouncementManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    enabled: false,
    type: 'both',
    badge: 'NEW ANNOUNCEMENT',
    title: 'Admissions Open for 2026 Batches!',
    message:
      'Book a free 1:1 career counselling session and explore our ISO & E-MAX certified Diploma, AI, and Bootcamp programs.',
    imageUrl: '/images/hero_banner2.png',
    imageAlt: 'WeLearn Academy Announcement',
    linkUrl: '/courses.html',
    linkLabel: 'Explore Programs',
    openInNewTab: false,
    triggerMode: 'on_enter',
    delaySeconds: 2,
    intervalValue: 5,
    intervalUnit: 'minutes',
    frequency: 'once_per_session',
    pages: ['all'],
    version: 1,
    updatedAt: '',
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/announcement', { cache: 'no-store' });
        const json = await res.json();
        if (json.success && json.data) {
          setForm((prev) => ({ ...prev, ...json.data }));
        }
      } catch (err) {
        showToast('Failed to load announcement settings: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const togglePage = (pageId) => {
    setForm((prev) => {
      const current = Array.isArray(prev.pages) ? prev.pages : ['all'];
      if (pageId === 'all') {
        return { ...prev, pages: ['all'] };
      }
      const withoutAll = current.filter((p) => p !== 'all');
      const next = withoutAll.includes(pageId)
        ? withoutAll.filter((p) => p !== pageId)
        : [...withoutAll, pageId];
      return { ...prev, pages: next.length === 0 ? ['all'] : next };
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success && json.url) {
        setField('imageUrl', json.url);
        showToast('Image uploaded! Click "Save Announcement Live" to publish.');
      } else {
        showToast(json.error || 'Image upload failed', 'error');
      }
    } catch (err) {
      showToast('Upload error: ' + err.message, 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/announcement', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        if (json.data) setForm((prev) => ({ ...prev, ...json.data }));
        showToast(json.message || 'Announcement saved live!');
      } else {
        showToast(json.error || 'Failed to save announcement', 'error');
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
        Loading Global Announcement Manager...
      </div>
    );
  }

  const showImageSection = form.type === 'both' || form.type === 'image';
  const showTextSection = form.type === 'both' || form.type === 'text';
  const showEntrySettings = form.triggerMode === 'on_enter' || form.triggerMode === 'both';
  const showIntervalSettings = form.triggerMode === 'interval' || form.triggerMode === 'both';
  const activePages = Array.isArray(form.pages) ? form.pages : ['all'];

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${
            toast.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {toast.type === 'error' ? (
            <WarningCircle size={16} weight="fill" className="text-rose-500" />
          ) : (
            <CheckCircle size={16} weight="fill" className="text-emerald-500" />
          )}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} className="ml-1 opacity-60 hover:opacity-100">
            <X size={13} weight="bold" />
          </button>
        </div>
      )}

      {/* Top Master Banner & Live Toggle */}
      <div className="admin-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-200/70 flex items-center justify-center shrink-0">
            <FluentIcon name={FLUENT_ICONS.announcement} size={26} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">Global Announcement Popup</h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                  form.enabled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                {form.enabled ? '● LIVE on Website' : 'OFF (Hidden)'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Display an image, text, or combined popup with an optional link when visitors enter or on a repeating timer.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={form.enabled}
            onClick={() => setField('enabled', !form.enabled)}
            className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors cursor-pointer ${
              form.enabled ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                form.enabled ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
          <span className="text-xs font-extrabold text-slate-700 w-9">
            {form.enabled ? 'ON' : 'OFF'}
          </span>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-btn-secondary py-2 px-3 text-xs hidden md:inline-flex"
          >
            <ArrowSquareOut size={14} />
            <span>Open Site</span>
          </a>
        </div>
      </div>

      {/* Main Split Grid: Controls Left + Live Preview Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Graphical Controls */}
        <div className="xl:col-span-7 space-y-5">
          {/* 1. Popup Format Selector */}
          <div className="admin-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <FluentIcon name={FLUENT_ICONS.sparkles} size={18} />
              <h3 className="text-sm font-extrabold text-slate-900">1. Choose Announcement Format</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TYPE_OPTIONS.map((opt) => {
                const selected = form.type === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setField('type', opt.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-orange-50/80 border-[#f95738] ring-2 ring-[#f95738]/20 shadow-sm'
                        : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <FluentIcon name={opt.icon} size={22} />
                    <div className="text-xs font-extrabold text-slate-900 mt-2">{opt.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Content Controls */}
          <div className="admin-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FluentIcon name={FLUENT_ICONS.edit} size={18} />
              <h3 className="text-sm font-extrabold text-slate-900">2. Announcement Content</h3>
            </div>

            {showImageSection && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="admin-label mb-0">Announcement Image</label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a1128] hover:bg-slate-800 text-white text-[11px] font-bold transition cursor-pointer"
                    >
                      {uploading ? (
                        <CircleNotch size={13} className="animate-spin" />
                      ) : (
                        <CloudArrowUp size={14} weight="bold" />
                      )}
                      <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                    </button>
                    {form.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setField('imageUrl', '')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 text-[11px] font-bold hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash size={13} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setField('imageUrl', e.target.value)}
                  className="admin-input"
                  placeholder="/images/banner.png or https://..."
                />
                <input
                  type="text"
                  value={form.imageAlt}
                  onChange={(e) => setField('imageAlt', e.target.value)}
                  className="admin-input"
                  placeholder="Image description (alt text)"
                />
              </div>
            )}

            {showTextSection && (
              <div className="space-y-3">
                <div>
                  <label className="admin-label">Small Badge Label (optional)</label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setField('badge', e.target.value)}
                    className="admin-input"
                    placeholder="e.g. NEW BATCH, SPECIAL OFFER, IMPORTANT NOTICE"
                    maxLength={60}
                  />
                </div>
                <div>
                  <label className="admin-label">Headline Title</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setField('title', e.target.value)}
                    className="admin-input font-semibold"
                    placeholder="Enter a clear, attention-grabbing headline"
                    maxLength={140}
                  />
                </div>
                <div>
                  <label className="admin-label">Announcement Message</label>
                  <textarea
                    rows={3}
                    value={form.message}
                    onChange={(e) => setField('message', e.target.value)}
                    className="admin-input resize-y"
                    placeholder="Write the announcement details shown to visitors..."
                    maxLength={1000}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. Optional Clickable Link */}
          <div className="admin-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FluentIcon name={FLUENT_ICONS.globe} size={18} />
              <h3 className="text-sm font-extrabold text-slate-900">3. Optional Link & Button</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="admin-label">Link URL (leave blank for no link)</label>
                <input
                  type="text"
                  value={form.linkUrl}
                  onChange={(e) => setField('linkUrl', e.target.value)}
                  className="admin-input"
                  placeholder="/courses.html or https://..."
                />
              </div>
              <div>
                <label className="admin-label">Button Label</label>
                <input
                  type="text"
                  value={form.linkLabel}
                  onChange={(e) => setField('linkLabel', e.target.value)}
                  className="admin-input"
                  placeholder="Explore Programs"
                  maxLength={50}
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(form.openInNewTab)}
                onChange={(e) => setField('openInNewTab', e.target.checked)}
                className="w-4 h-4 accent-[#f95738] rounded"
              />
              <span>Open link in a new browser tab</span>
            </label>
          </div>

          {/* 4. Timing & Page Rules */}
          <div className="admin-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FluentIcon name={FLUENT_ICONS.clock} size={18} />
              <h3 className="text-sm font-extrabold text-slate-900">4. Display Timing & Pages</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TRIGGER_OPTIONS.map((opt) => {
                const selected = form.triggerMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setField('triggerMode', opt.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-indigo-50/80 border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm'
                        : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <FluentIcon name={opt.icon} size={20} />
                    <div className="text-xs font-extrabold text-slate-900 mt-1.5">{opt.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{opt.desc}</div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {showEntrySettings && (
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1.5">
                    <span>Entry Delay (seconds)</span>
                    <span className="font-mono text-[#f95738]">{form.delaySeconds}s</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    step="1"
                    value={form.delaySeconds}
                    onChange={(e) => setField('delaySeconds', Number(e.target.value))}
                    className="w-full accent-[#f95738]"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Wait time after page loads before showing on entry.
                  </p>
                </div>
              )}

              {showEntrySettings && (
                <div>
                  <label className="admin-label">Entry Frequency</label>
                  <select
                    value={form.frequency}
                    onChange={(e) => setField('frequency', e.target.value)}
                    className="admin-input bg-white"
                  >
                    <option value="once_per_session">Once per browser session</option>
                    <option value="once_per_day">Once every 24 hours</option>
                    <option value="always">Every time visitor enters / refreshes</option>
                  </select>
                </div>
              )}

              {showIntervalSettings && (
                <div className="sm:col-span-2 p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-200/70">
                  <label className="admin-label text-indigo-900">Repeat Every (Time Interval)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={form.intervalUnit === 'seconds' ? 5 : 1}
                      max={form.intervalUnit === 'seconds' ? 3600 : form.intervalUnit === 'minutes' ? 1440 : 168}
                      value={form.intervalValue}
                      onChange={(e) => setField('intervalValue', Number(e.target.value) || 1)}
                      className="admin-input w-28 bg-white font-bold"
                    />
                    <select
                      value={form.intervalUnit}
                      onChange={(e) => setField('intervalUnit', e.target.value)}
                      className="admin-input w-40 bg-white font-semibold"
                    >
                      <option value="seconds">Seconds</option>
                      <option value="minutes">Minutes</option>
                      <option value="hours">Hours</option>
                    </select>
                  </div>
                  <p className="text-[10px] text-indigo-700/80 mt-1.5">
                    Minimum interval is 5 seconds. Skips automatically if the user already has another popup open.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-1">
              <label className="admin-label">Show On Website Pages</label>
              <div className="flex flex-wrap gap-2">
                {PAGE_OPTIONS.map((page) => {
                  const isActive = activePages.includes(page.id);
                  return (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => togglePage(page.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                        isActive
                          ? 'bg-[#0a1128] text-white border-[#0a1128] shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {isActive ? '✓ ' : ''}
                      {page.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving} className="admin-btn-primary w-full py-3.5 text-sm">
            {saving ? <CircleNotch size={16} className="animate-spin" /> : <FloppyDisk size={16} weight="bold" />}
            <span>
              {saving
                ? 'Saving Announcement...'
                : form.enabled
                  ? 'Save & Publish Announcement Live'
                  : 'Save Announcement (Currently OFF)'}
            </span>
          </button>
        </div>

        {/* RIGHT COLUMN: Live Visual Popup Preview */}
        <div className="xl:col-span-5 xl:sticky xl:top-20 space-y-3">
          <div className="admin-card overflow-hidden">
            <div className="px-4 py-3 bg-[#0a1128] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold">
                <FluentIcon name={FLUENT_ICONS.eye} size={16} />
                <span>Live Popup Preview</span>
              </div>
              <span className="text-[10px] font-semibold text-slate-300 bg-white/10 px-2 py-0.5 rounded-full">
                {form.type === 'both' ? 'Image + Text' : form.type === 'image' ? 'Image Only' : 'Text Only'}
              </span>
            </div>

            <div className="p-5 bg-slate-900/90 flex items-center justify-center min-h-[340px]">
              <div
                className={`relative w-full max-w-[380px] rounded-2xl overflow-hidden shadow-2xl border border-white/15 ${
                  form.type === 'image' ? 'bg-[#0a1128]' : 'bg-white'
                }`}
              >
                {/* Mock Close Button */}
                <span className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-[#0a1128]/80 text-white border border-white/25 flex items-center justify-center text-xs font-bold">
                  ✕
                </span>

                {showImageSection && form.imageUrl && (
                  <div className="bg-[#0a1128] overflow-hidden">
                    <img
                      src={form.imageUrl}
                      alt={form.imageAlt || 'Preview'}
                      className={`w-full block ${
                        form.type === 'image' ? 'max-h-[340px] object-contain mx-auto' : 'h-44 object-cover'
                      }`}
                    />
                  </div>
                )}

                {form.type === 'image' && !form.imageUrl && (
                  <div className="py-16 px-6 text-center text-slate-400 text-xs">
                    Upload an image or paste an image URL to preview your poster popup.
                  </div>
                )}

                {form.type === 'image' && form.linkUrl && (
                  <div className="p-3 bg-[#0a1128] border-t border-white/10 flex justify-center">
                    <span className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#f95738] to-[#e04124] text-white text-xs font-extrabold shadow-lg">
                      <span>{form.linkLabel || 'Learn More'}</span>
                      <span>→</span>
                    </span>
                  </div>
                )}

                {showTextSection && (
                  <div
                    className={`p-5 text-center ${
                      form.type === 'text' ? 'pt-8 bg-gradient-to-b from-orange-50 to-white' : ''
                    }`}
                  >
                    {form.badge && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/25 text-[#ea4325] text-[9px] font-extrabold uppercase tracking-wider mb-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f95738]" />
                        <span>{form.badge}</span>
                      </div>
                    )}
                    <h4 className="text-base font-extrabold text-[#0a1128] leading-snug">
                      {form.title || 'Your Announcement Title'}
                    </h4>
                    {form.message && (
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed whitespace-pre-line">
                        {form.message}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                      {form.linkUrl && (
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#f95738] to-[#e04124] text-white text-xs font-extrabold shadow-md">
                          <span>{form.linkLabel || 'Learn More'}</span>
                          <span>→</span>
                        </span>
                      )}
                      <span className="px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold">
                        Close
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
              <span>
                Trigger:{' '}
                <strong className="text-slate-900">
                  {form.triggerMode === 'on_enter'
                    ? `On Enter (${form.delaySeconds}s delay)`
                    : form.triggerMode === 'interval'
                      ? `Every ${form.intervalValue} ${form.intervalUnit}`
                      : `On Enter (${form.delaySeconds}s) + Every ${form.intervalValue} ${form.intervalUnit}`}
                </strong>
              </span>
              <span className="font-mono text-[10px] text-slate-400">v{form.version || 1}</span>
            </div>
          </div>

          <div className="admin-card p-4 text-[11px] text-slate-500 leading-relaxed">
            <strong className="text-slate-700">Tip:</strong> Every time you save a change, the announcement version
            updates automatically so visitors immediately see your latest popup on their next page load.
          </div>
        </div>
      </div>
    </form>
  );
}
