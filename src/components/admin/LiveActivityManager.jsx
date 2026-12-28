'use client';
import React, { useState, useEffect } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  Plus,
  Trash,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  ArrowSquareOut,
  X,
} from './AdminIcons';

const EMOJI_PRESETS = ['⚡', '🎓', '💼', '🌟', '🎯', '🛡️', '🏆', '🚀', '💻', '🔥', '📢', '🎉'];

const PAGE_OPTIONS = [
  { id: 'all', label: 'All Pages' },
  { id: 'home', label: 'Home' },
  { id: 'courses', label: 'Courses' },
  { id: 'course', label: 'Course Details' },
  { id: 'contact', label: 'Contact' },
];

export default function LiveActivityManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [previewIndex, setPreviewIndex] = useState(0);

  const [form, setForm] = useState({
    enabled: true,
    initialDelaySeconds: 3,
    intervalSeconds: 14,
    durationSeconds: 5,
    accentColor: '#f95738',
    highlightColor: '#fbbf24',
    pages: ['all'],
    items: [],
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/live-activity', { cache: 'no-store' });
        const json = await res.json();
        if (json.success && json.data) {
          setForm((prev) => ({ ...prev, ...json.data }));
        }
      } catch (err) {
        showToast('Failed to load live activity cards: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const togglePage = (pageId) => {
    setForm((prev) => {
      const current = Array.isArray(prev.pages) ? prev.pages : ['all'];
      if (pageId === 'all') return { ...prev, pages: ['all'] };
      const withoutAll = current.filter((p) => p !== 'all');
      const next = withoutAll.includes(pageId)
        ? withoutAll.filter((p) => p !== pageId)
        : [...withoutAll, pageId];
      return { ...prev, pages: next.length === 0 ? ['all'] : next };
    });
  };

  const updateItem = (idx, key, value) => {
    setForm((prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, items: next };
    });
    setPreviewIndex(idx);
  };

  const addItem = () => {
    const newItem = {
      id: `act-${Date.now()}`,
      enabled: true,
      icon: '🎓',
      title: 'New Student (City)',
      action: 'enrolled in',
      course: 'Your Course Name',
      linkUrl: '',
    };
    setForm((prev) => {
      const next = [...prev.items, newItem];
      setPreviewIndex(next.length - 1);
      return { ...prev, items: next };
    });
  };

  const removeItem = (idx) => {
    setForm((prev) => {
      const next = prev.items.filter((_, i) => i !== idx);
      setPreviewIndex((cur) => Math.max(0, Math.min(cur, next.length - 1)));
      return { ...prev, items: next };
    });
  };

  const moveItem = (idx, dir) => {
    setForm((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.items.length) return prev;
      const next = [...prev.items];
      [next[idx], next[target]] = [next[target], next[idx]];
      setPreviewIndex(target);
      return { ...prev, items: next };
    });
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/live-activity', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        if (json.data) setForm((prev) => ({ ...prev, ...json.data }));
        showToast(json.message || 'Live activity cards saved!');
      } else {
        showToast(json.error || 'Failed to save changes', 'error');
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
        Loading Live Activity Cards Manager...
      </div>
    );
  }

  const activePages = Array.isArray(form.pages) ? form.pages : ['all'];
  const previewCard = form.items[previewIndex] || form.items[0] || {
    icon: '💼',
    title: 'Suman R. (Bishnupur)',
    action: 'placed as',
    course: 'Full Stack React Developer (₹6.2 LPA)',
  };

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

      {/* Top Master Banner */}
      <div className="admin-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/70 flex items-center justify-center shrink-0">
            <FluentIcon name={FLUENT_ICONS.star} size={26} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">Live Activity Cards</h2>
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
              Fully control the small floating notification card in the bottom-left corner of your website.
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

      {/* Main Split: Settings + Cards Left | Live Preview Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-5">
          {/* Display Timing, Colors & Pages */}
          <div className="admin-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FluentIcon name={FLUENT_ICONS.clock} size={18} />
              <h3 className="text-sm font-extrabold text-slate-900">1. Timing, Colors & Page Visibility</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                  <span>First Card Delay</span>
                  <span className="font-mono text-[#f95738]">{form.initialDelaySeconds}s</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={form.initialDelaySeconds}
                  onChange={(e) => setField('initialDelaySeconds', Number(e.target.value))}
                  className="w-full accent-[#f95738]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                  <span>Repeat Every</span>
                  <span className="font-mono text-[#f95738]">{form.intervalSeconds}s</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="60"
                  value={form.intervalSeconds}
                  onChange={(e) => setField('intervalSeconds', Number(e.target.value))}
                  className="w-full accent-[#f95738]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                  <span>Stay Visible</span>
                  <span className="font-mono text-[#f95738]">{form.durationSeconds}s</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="20"
                  value={form.durationSeconds}
                  onChange={(e) => setField('durationSeconds', Number(e.target.value))}
                  className="w-full accent-[#f95738]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <input
                  type="color"
                  value={form.accentColor}
                  onChange={(e) => setField('accentColor', e.target.value)}
                  className="w-9 h-9 rounded-lg border-0 cursor-pointer bg-transparent"
                />
                <div>
                  <div className="text-xs font-bold text-slate-800">Card Accent Color</div>
                  <div className="text-[10px] font-mono text-slate-500">{form.accentColor}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <input
                  type="color"
                  value={form.highlightColor}
                  onChange={(e) => setField('highlightColor', e.target.value)}
                  className="w-9 h-9 rounded-lg border-0 cursor-pointer bg-transparent"
                />
                <div>
                  <div className="text-xs font-bold text-slate-800">Highlight Text Color</div>
                  <div className="text-[10px] font-mono text-slate-500">{form.highlightColor}</div>
                </div>
              </div>
            </div>

            <div>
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

          {/* Rotating Cards List */}
          <div className="admin-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FluentIcon name={FLUENT_ICONS.edit} size={18} />
                <h3 className="text-sm font-extrabold text-slate-900">
                  2. Manage Rotating Cards ({form.items.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0a1128] hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
              >
                <Plus size={14} weight="bold" />
                <span>Add New Card</span>
              </button>
            </div>

            {form.items.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                No cards yet. Click <strong>Add New Card</strong> to create one.
              </div>
            ) : (
              <div className="space-y-3">
                {form.items.map((item, idx) => {
                  const isSelected = previewIndex === idx;
                  return (
                    <div
                      key={item.id || idx}
                      onClick={() => setPreviewIndex(idx)}
                      className={`p-4 rounded-2xl border transition-all space-y-3 ${
                        isSelected
                          ? 'bg-orange-50/40 border-[#f95738]/60 ring-1 ring-[#f95738]/20'
                          : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
                      } ${item.enabled === false ? 'opacity-60' : ''}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-500">
                            #{idx + 1}
                          </span>
                          <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={item.enabled !== false}
                              onChange={(e) => updateItem(idx, 'enabled', e.target.checked)}
                              className="w-3.5 h-3.5 accent-emerald-600 rounded"
                            />
                            <span>{item.enabled === false ? 'Hidden' : 'Visible'}</span>
                          </label>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); moveItem(idx, -1); }}
                            disabled={idx === 0}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                            title="Move Up"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); moveItem(idx, 1); }}
                            disabled={idx === form.items.length - 1}
                            className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                            title="Move Down"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); removeItem(idx); }}
                            className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 cursor-pointer"
                            title="Delete Card"
                          >
                            <Trash size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-2">
                          <label className="admin-label">Icon</label>
                          <input
                            type="text"
                            value={item.icon || ''}
                            onChange={(e) => updateItem(idx, 'icon', e.target.value)}
                            className="admin-input text-center text-base"
                            maxLength={8}
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <label className="admin-label">Top Title (Name &amp; City)</label>
                          <input
                            type="text"
                            value={item.title || ''}
                            onChange={(e) => updateItem(idx, 'title', e.target.value)}
                            className="admin-input font-semibold"
                            placeholder="e.g. Suman R. (Bishnupur)"
                            maxLength={80}
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <label className="admin-label">Action Text</label>
                          <input
                            type="text"
                            value={item.action || ''}
                            onChange={(e) => updateItem(idx, 'action', e.target.value)}
                            className="admin-input"
                            placeholder="e.g. placed as / enrolled in"
                            maxLength={60}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="admin-label">Highlighted Course / Result</label>
                          <input
                            type="text"
                            value={item.course || ''}
                            onChange={(e) => updateItem(idx, 'course', e.target.value)}
                            className="admin-input font-semibold"
                            placeholder="e.g. Full Stack React Developer (₹6.2 LPA)"
                            maxLength={120}
                          />
                        </div>
                        <div>
                          <label className="admin-label">Optional Click Link</label>
                          <input
                            type="text"
                            value={item.linkUrl || ''}
                            onChange={(e) => updateItem(idx, 'linkUrl', e.target.value)}
                            className="admin-input"
                            placeholder="/courses.html or https://..."
                          />
                        </div>
                      </div>

                      {/* Quick Emoji Bar */}
                      <div className="flex flex-wrap items-center gap-1 pt-0.5">
                        <span className="text-[10px] font-bold text-slate-400 mr-1">Quick Icons:</span>
                        {EMOJI_PRESETS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={(e) => { e.stopPropagation(); updateItem(idx, 'icon', em); }}
                            className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center border transition cursor-pointer ${
                              item.icon === em
                                ? 'bg-orange-100 border-[#f95738]'
                                : 'bg-white border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button type="submit" disabled={saving} className="admin-btn-primary w-full py-3.5 text-sm">
            {saving ? <CircleNotch size={16} className="animate-spin" /> : <FloppyDisk size={16} weight="bold" />}
            <span>{saving ? 'Saving Live Cards...' : 'Save Live Activity Cards'}</span>
          </button>
        </div>

        {/* Right Sticky Live Preview */}
        <div className="xl:col-span-4 xl:sticky xl:top-20 space-y-3">
          <div className="admin-card overflow-hidden">
            <div className="px-4 py-3 bg-[#0a1128] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold">
                <FluentIcon name={FLUENT_ICONS.eye} size={16} />
                <span>Live Card Preview</span>
              </div>
              <span className="text-[10px] text-slate-300 bg-white/10 px-2 py-0.5 rounded-full">
                Card #{previewIndex + 1}
              </span>
            </div>

            <div className="p-6 bg-slate-950 min-h-[160px] flex items-center justify-center">
              <div
                className="w-full max-w-[330px] rounded-xl px-4 py-3 flex items-center gap-3 shadow-2xl border border-white/10 text-white"
                style={{
                  background: 'rgba(10, 17, 40, 0.94)',
                  borderLeft: `4px solid ${form.accentColor}`,
                  boxShadow: `0 12px 32px rgba(0,0,0,0.45), 0 0 18px ${form.accentColor}33`,
                }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-base shrink-0 border"
                  style={{
                    background: `${form.accentColor}26`,
                    borderColor: `${form.accentColor}55`,
                  }}
                >
                  {previewCard.icon || '⚡'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold leading-tight text-white truncate">
                    {previewCard.title || 'Title goes here'}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    {previewCard.action || 'action'}{' '}
                    <span className="font-semibold" style={{ color: form.highlightColor }}>
                      {previewCard.course || 'Highlighted text'}
                    </span>
                  </div>
                </div>
                <span className="text-slate-400 text-xs shrink-0">✕</span>
              </div>
            </div>

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600 flex items-center justify-between">
              <span>Click any card on the left to preview</span>
              <span className="font-bold text-slate-800">
                {form.items.filter((i) => i.enabled !== false).length} active
              </span>
            </div>
          </div>

          <div className="admin-card p-4 text-[11px] text-slate-500 leading-relaxed">
            <strong className="text-slate-700">Tip:</strong> Toggle the master switch OFF anytime if you want to hide
            this floating card without deleting your saved messages.
          </div>
        </div>
      </div>
    </form>
  );
}
