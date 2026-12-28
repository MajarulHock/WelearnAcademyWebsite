'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  Plus,
  Trash,
  CloudArrowUp,
  ArrowsClockwise,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  X,
} from './AdminIcons';

function humanizeKey(key) {
  return String(key)
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

function isImagePath(val) {
  if (typeof val !== 'string') return false;
  return /^(\/(?:images|uploads)\/|https?:\/\/).+\.(?:png|jpe?g|webp|gif|svg|avif)/i.test(val.trim());
}

function makeBlankFromTemplate(sample) {
  if (sample === null || sample === undefined) return '';
  if (typeof sample === 'string') return '';
  if (typeof sample === 'number') return 0;
  if (typeof sample === 'boolean') return false;
  if (Array.isArray(sample)) return [];
  if (typeof sample === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(sample)) {
      out[k] = makeBlankFromTemplate(v);
    }
    return out;
  }
  return '';
}

function VisualFieldEditor({ value, onChange, fieldName = '', onUpload, uploadingKey, pathKey = 'root' }) {
  // Boolean
  if (typeof value === 'boolean') {
    return (
      <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 py-1">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
          className="rounded accent-[#f95738] w-4 h-4"
        />
        <span>{value ? 'Enabled' : 'Disabled'}</span>
      </label>
    );
  }

  // Number
  if (typeof value === 'number') {
    return (
      <input
        type="number"
        value={Number.isNaN(value) ? '' : value}
        onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
        className="admin-input py-2 font-semibold"
      />
    );
  }

  // String (image preview+upload, long textarea, or single-line input)
  if (typeof value === 'string' || value === null || value === undefined) {
    const str = value ?? '';
    const isImg = isImagePath(str) || /image|logo|symbol|banner|avatar|photo|src/i.test(fieldName);
    const isLong =
      str.length > 90 ||
      /desc|quote|answer|content|subtitle|text|summary|bio|intro|overview|body/i.test(fieldName);

    if (isImg) {
      return (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={str}
              onChange={(e) => onChange(e.target.value)}
              className="admin-input py-2 font-mono text-[11px]"
              placeholder="/images/..."
            />
            <label className="admin-btn-dark px-3 py-2 cursor-pointer shrink-0">
              {uploadingKey === pathKey ? (
                <CircleNotch size={13} className="animate-spin" />
              ) : (
                <CloudArrowUp size={14} weight="bold" />
              )}
              <span className="hidden sm:inline">Upload</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) onUpload(file, onChange, pathKey);
                }}
              />
            </label>
          </div>
          {str && (
            <img
              src={str}
              alt={fieldName}
              className="h-16 w-auto max-w-[160px] object-contain rounded-lg border border-slate-200 bg-slate-900 p-1"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          )}
        </div>
      );
    }

    if (isLong) {
      return (
        <textarea
          rows={Math.min(5, Math.max(2, Math.ceil(str.length / 80)))}
          value={str}
          onChange={(e) => onChange(e.target.value)}
          className="admin-input py-2"
        />
      );
    }

    return (
      <input
        type="text"
        value={str}
        onChange={(e) => onChange(e.target.value)}
        className="admin-input py-2"
      />
    );
  }

  // Array
  if (Array.isArray(value)) {
    const isPrimitiveArray = value.length === 0 || value.every((x) => typeof x !== 'object' || x === null);

    const handleAdd = () => {
      const nextItem = value.length > 0 ? makeBlankFromTemplate(value[0]) : '';
      onChange([...value, nextItem]);
    };

    const handleRemove = (idx) => {
      onChange(value.filter((_, i) => i !== idx));
    };

    const handleMove = (idx, dir) => {
      const target = idx + dir;
      if (target < 0 || target >= value.length) return;
      const next = [...value];
      [next[idx], next[target]] = [next[target], next[idx]];
      onChange(next);
    };

    return (
      <div className="space-y-2.5">
        {isPrimitiveArray ? (
          <div className="space-y-2">
            {value.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type={typeof item === 'number' ? 'number' : 'text'}
                  value={item ?? ''}
                  onChange={(e) => {
                    const next = [...value];
                    next[idx] = typeof item === 'number' ? Number(e.target.value) : e.target.value;
                    onChange(next);
                  }}
                  className="admin-input py-2 flex-1"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Remove item"
                >
                  <Trash size={13} weight="bold" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {value.map((item, idx) => {
              const title =
                item?.title || item?.name || item?.label || item?.question || `Item #${idx + 1}`;
              return (
                <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
                  <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 truncate">
                      <span className="text-[#f95738] mr-1.5">#{idx + 1}</span>
                      {String(title).slice(0, 60)}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        className="px-2 py-1 rounded border border-slate-200 text-[10px] font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        title="Move up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === value.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        className="px-2 py-1 rounded border border-slate-200 text-[10px] font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        title="Move down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        className="p-1.5 rounded border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                        title="Delete item"
                      >
                        <Trash size={13} weight="bold" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <VisualFieldEditor
                      value={item}
                      onChange={(updated) => {
                        const next = [...value];
                        next[idx] = updated;
                        onChange(next);
                      }}
                      onUpload={onUpload}
                      uploadingKey={uploadingKey}
                      pathKey={`${pathKey}.${idx}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <button type="button" onClick={handleAdd} className="admin-btn-secondary py-1.5 text-[11px]">
          <Plus size={13} weight="bold" />
          <span>Add New Item</span>
        </button>
      </div>
    );
  }

  // Object
  const entries = Object.entries(value);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {entries.map(([k, v]) => {
        const isComplex = v && typeof v === 'object';
        const isWide =
          isComplex ||
          (typeof v === 'string' && v.length > 70) ||
          /desc|quote|answer|content|subtitle|address|summary|overview|text/i.test(k);
        return (
          <div key={k} className={isWide ? 'md:col-span-2' : ''}>
            <label className="admin-label">{humanizeKey(k)}</label>
            <VisualFieldEditor
              value={v}
              fieldName={k}
              onChange={(updated) => onChange({ ...value, [k]: updated })}
              onUpload={onUpload}
              uploadingKey={uploadingKey}
              pathKey={`${pathKey}.${k}`}
            />
          </div>
        );
      })}
    </div>
  );
}

export default function ContentManagerSection() {
  const [stores, setStores] = useState([]);
  const [activeKey, setActiveKey] = useState('siteConfig');
  const [exportNames, setExportNames] = useState([]);
  const [activeExport, setActiveExport] = useState('');
  const [exportsData, setExportsData] = useState({});
  const [loadingList, setLoadingList] = useState(true);
  const [loadingStore, setLoadingStore] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploadingKey, setUploadingKey] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  const fetchStores = useCallback(async () => {
    try {
      setLoadingList(true);
      const res = await fetch('/api/content');
      const data = await res.json();
      if (data.success) setStores(data.stores);
    } finally {
      setLoadingList(false);
    }
  }, []);

  const loadStore = useCallback(async (key) => {
    try {
      setLoadingStore(true);
      const res = await fetch(`/api/content?key=${encodeURIComponent(key)}`);
      const data = await res.json();
      if (data.success) {
        setActiveKey(key);
        setExportNames(data.exportNames || []);
        setActiveExport(data.exportNames?.[0] || '');
        setExportsData(data.exports || {});
        setDirty(false);
      } else {
        showToast(data.error || 'Failed to load content.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    fetchStores();
    loadStore('siteConfig');
  }, [fetchStores, loadStore]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: activeKey, exports: exportsData }),
      });
      const data = await res.json();
      if (data.success) {
        setDirty(false);
        showToast(data.message);
        fetchStores();
      } else {
        showToast(data.error || 'Save failed.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (file, onDone, pathKey) => {
    setUploadingKey(pathKey);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success && data.url) {
        onDone(data.url);
        setDirty(true);
        showToast('Image uploaded — click "Save Content Live" to publish.');
      } else {
        showToast(data.error || 'Upload failed.', 'error');
      }
    } finally {
      setUploadingKey(null);
    }
  };

  const currentStore = stores.find((s) => s.key === activeKey);

  return (
    <div className="space-y-5">
      {toast && (
        <div className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm ${toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>
          <span className="flex items-center gap-2">
            {toast.type === 'error' ? <WarningCircle size={16} weight="fill" /> : <CheckCircle size={16} weight="fill" />}
            {toast.message}
          </span>
          <button onClick={() => setToast(null)}><X size={15} weight="bold" /></button>
        </div>
      )}

      {/* Store Selector Tabs */}
      <div className="admin-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FluentIcon name={FLUENT_ICONS.about} size={24} />
            <div>
              <h2 className="text-sm font-bold text-slate-900">All Website Content Manager</h2>
              <p className="text-[11px] text-slate-500">
                Edit every stat, testimonial, FAQ, gallery photo, roadmap, event, contact info & course syllabus visually — zero coding.
              </p>
            </div>
          </div>

          <button type="button" onClick={fetchStores} className="admin-btn-secondary py-1.5">
            <ArrowsClockwise size={14} weight="bold" />
            <span>Refresh</span>
          </button>
        </div>

        {loadingList ? (
          <div className="py-4 text-center text-xs text-slate-400">
            <CircleNotch size={16} className="animate-spin inline mr-1.5" /> Loading content modules...
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2">
            {stores.map((s) => {
              const active = activeKey === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => {
                    if (dirty && !window.confirm('Discard unsaved edits and switch content section?')) return;
                    loadStore(s.key);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-[#0a1128] text-white border-[#0a1128] shadow-sm ring-1 ring-indigo-400/40'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-orange-50 hover:border-orange-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <FluentIcon name={s.icon} size={18} />
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-white text-slate-500 border border-slate-200'}`}>
                      {s.count}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold truncate">{s.label}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Editor Body */}
      <div className="admin-card overflow-hidden">
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {currentStore && <FluentIcon name={currentStore.icon} size={24} />}
            <div>
              <h3 className="text-sm font-bold text-slate-900">{currentStore?.label || 'Content Editor'}</h3>
              <p className="text-[11px] text-slate-500">{currentStore?.desc}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {exportNames.length > 1 && (
              <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 gap-1">
                {exportNames.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setActiveExport(n)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                      activeExport === n ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {humanizeKey(n)}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={!dirty || saving || loadingStore}
              onClick={handleSave}
              className="admin-btn-primary"
            >
              {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
              <span>{saving ? 'Saving...' : dirty ? 'Save Content Live *' : 'Saved'}</span>
            </button>
          </div>
        </div>

        <div className="p-6 max-h-[650px] overflow-y-auto">
          {loadingStore ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
              Loading {currentStore?.label || 'content'}...
            </div>
          ) : activeExport && exportsData[activeExport] !== undefined ? (
            <VisualFieldEditor
              value={exportsData[activeExport]}
              fieldName={activeExport}
              onChange={(updated) => {
                setExportsData((prev) => ({ ...prev, [activeExport]: updated }));
                setDirty(true);
              }}
              onUpload={handleUpload}
              uploadingKey={uploadingKey}
              pathKey={`${activeKey}.${activeExport}`}
            />
          ) : (
            <p className="text-center text-xs text-slate-400 py-8">Select a content module above to edit.</p>
          )}
        </div>
      </div>
    </div>
  );
}
