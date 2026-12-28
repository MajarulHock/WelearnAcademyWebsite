'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  MagnifyingGlass,
  ArrowsClockwise,
  Trash,
  CloudArrowUp,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  X,
} from './AdminIcons';

export default function MediaManagerSection() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [cacheBust, setCacheBust] = useState(Date.now());
  const [busyPath, setBusyPath] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchAssets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/media');
      const data = await res.json();
      if (data.success) {
        setAssets(data.data);
      } else {
        showToast(data.error || 'Failed to load media.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const handleUploadNew = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyPath('__new__');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'public/images');
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setCacheBust(Date.now());
        fetchAssets();
      } else {
        showToast(data.error || 'Upload failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyPath(null);
      e.target.value = '';
    }
  };

  const handleReplace = async (asset, file) => {
    if (!file) return;
    setBusyPath(asset.path);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('replacePath', asset.path);
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        showToast(`Replaced "${asset.name}" live across the whole website! Backup saved.`);
        setCacheBust(Date.now());
        fetchAssets();
      } else {
        showToast(data.error || 'Replace failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyPath(null);
    }
  };

  const handleDelete = async (asset) => {
    if (!window.confirm(`Delete "${asset.name}"? A backup copy will be saved.`)) return;
    setBusyPath(asset.path);
    try {
      const res = await fetch(`/api/media?path=${encodeURIComponent(asset.path)}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        fetchAssets();
      } else {
        showToast(data.error || 'Delete failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyPath(null);
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard?.writeText(url);
    showToast(`Copied URL: ${url}`);
  };

  const filtered = assets.filter((a) => {
    if (filter === 'logos' && !a.isLogo) return false;
    if (filter === 'uploads' && a.folder !== 'uploads') return false;
    if (search && !a.url.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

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

      {/* Header */}
      <div className="admin-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center shrink-0">
            <FluentIcon name={FLUENT_ICONS.image} size={26} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Logos & Media Manager</h2>
            <p className="text-xs text-slate-500">
              Replace any website logo, symbol, or banner in-place — changes apply instantly across every page (old file auto-backed up).
            </p>
          </div>
        </div>

        <label className="admin-btn-primary cursor-pointer shrink-0">
          {busyPath === '__new__' ? <CircleNotch size={14} className="animate-spin" /> : <CloudArrowUp size={15} weight="bold" />}
          <span>Upload New Image</span>
          <input type="file" accept="image/*" onChange={handleUploadNew} className="hidden" />
        </label>
      </div>

      {/* Filters */}
      <div className="admin-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { id: 'all', label: `All (${assets.length})` },
            { id: 'logos', label: `Logos & Symbols (${assets.filter((a) => a.isLogo).length})` },
            { id: 'uploads', label: `Uploads (${assets.filter((a) => a.folder === 'uploads').length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                filter === t.id
                  ? 'bg-[#0a1128] text-white border-[#0a1128]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search image name..."
              className="admin-input pl-9 w-52"
            />
            <MagnifyingGlass size={14} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <button type="button" onClick={fetchAssets} className="admin-btn-secondary">
            <ArrowsClockwise size={14} weight="bold" />
          </button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="admin-card p-12 text-center text-slate-400 text-xs">
          <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
          Loading logos & media...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((a) => (
            <div key={a.path} className="admin-card overflow-hidden flex flex-col">
              <div className="h-36 bg-[repeating-conic-gradient(#e2e8f0_0%_25%,#f8fafc_0%_50%)_50%/16px_16px] flex items-center justify-center p-3 relative">
                <img
                  src={`${a.url}?v=${cacheBust}`}
                  alt={a.name}
                  className="max-h-full max-w-full object-contain"
                />
                {a.isLogo && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#f95738] text-white text-[9px] font-bold uppercase tracking-wider shadow">
                    Logo
                  </span>
                )}
              </div>

              <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900 truncate" title={a.name}>{a.name}</div>
                  <button
                    type="button"
                    onClick={() => copyUrl(a.url)}
                    className="text-[10px] font-mono text-slate-400 hover:text-[#f95738] truncate block w-full text-left"
                    title="Click to copy URL"
                  >
                    {a.url}
                  </button>
                  <div className="text-[10px] text-slate-400 mt-0.5">{(a.size / 1024).toFixed(1)} KB</div>
                </div>

                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                  <label className="flex-1 admin-btn-dark py-1.5 text-[11px] cursor-pointer">
                    {busyPath === a.path ? (
                      <CircleNotch size={12} className="animate-spin" />
                    ) : (
                      <CloudArrowUp size={13} weight="bold" />
                    )}
                    <span>Replace</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={busyPath === a.path}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) handleReplace(a, f);
                      }}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDelete(a)}
                    disabled={busyPath === a.path}
                    className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
                    title="Delete asset"
                  >
                    <Trash size={14} weight="bold" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
