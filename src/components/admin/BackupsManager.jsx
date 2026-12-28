'use client';
import React, { useState, useEffect } from 'react';
import { ArrowsClockwise, CheckCircle, WarningCircle, CircleNotch, X } from './AdminIcons';

function formatBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${Math.round(b / 1024)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

export default function BackupsManager() {
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState('');
  const [groups, setGroups] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  const load = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/backups', { cache: 'no-store' });
      const json = await res.json();
      if (json.success) setGroups(json.data || []);
    } catch (err) { showToast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const restore = async (folder, fileName, targetPath) => {
    if (!window.confirm(`Restore "${targetPath}" to backup "${fileName}"?`)) return;
    setRestoring(`${folder}/${fileName}`);
    try {
      const res = await fetch('/api/backups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder, fileName }),
      });
      const json = await res.json();
      if (json.success) showToast(json.message);
      else showToast(json.error || 'Restore failed', 'error');
    } catch (err) { showToast(err.message, 'error'); }
    finally { setRestoring(''); }
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className={`fixed top-20 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)}><X size={13} weight="bold" /></button>
        </div>
      )}

      <div className="admin-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Automated Backup &amp; Restore Center</h2>
          <p className="text-xs text-slate-500">Every save automatically creates a snapshot. Restore any previous website configuration with 1 click.</p>
        </div>
        <button type="button" onClick={load} className="admin-btn-secondary py-2 px-3 text-xs">
          <ArrowsClockwise size={14} weight="bold" />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="admin-card p-12 text-center text-xs text-slate-400"><CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />Scanning backups...</div>
      ) : groups.length === 0 ? (
        <div className="admin-card p-12 text-center text-xs text-slate-400">No backups recorded yet. Backups are created automatically whenever you save changes.</div>
      ) : (
        <div className="space-y-4">
          {groups.map((g) => {
            const canRestore = g.targetPath.startsWith('public/');
            return (
              <div key={g.folder} className="admin-card p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div className="text-xs font-extrabold text-slate-900 font-mono">{g.targetPath}</div>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{g.backups.length} snapshot(s)</span>
                </div>
                <div className="space-y-1.5">
                  {g.backups.slice(0, 8).map((b) => (
                    <div key={b.fileName} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] font-semibold text-slate-700 truncate">{b.fileName}</div>
                        <div className="text-[10px] text-slate-400">{new Date(b.modifiedAt).toLocaleString()} · {formatBytes(b.size)}</div>
                      </div>
                      {canRestore && (
                        <button
                          type="button"
                          disabled={restoring === `${g.folder}/${b.fileName}`}
                          onClick={() => restore(g.folder, b.fileName, g.targetPath)}
                          className="px-3 py-1.5 rounded-lg bg-[#0a1128] hover:bg-[#f95738] text-white text-[11px] font-bold transition cursor-pointer"
                        >
                          {restoring === `${g.folder}/${b.fileName}` ? 'Restoring...' : 'Restore'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
