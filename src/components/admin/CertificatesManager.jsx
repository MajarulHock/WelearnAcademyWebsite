'use client';
import React, { useState, useEffect } from 'react';
import { FloppyDisk, Plus, Trash, CheckCircle, WarningCircle, CircleNotch, ArrowSquareOut, X } from './AdminIcons';

export default function CertificatesManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    fetch('/api/certificates?all=1', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => { if (json.success && Array.isArray(json.data)) setItems(json.data); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const addCert = () => {
    const num = String(items.length + 1).padStart(4, '0');
    setItems((p) => [{
      id: `cert-${Date.now()}`,
      certificateCode: `WL-${new Date().getFullYear()}-${num}`,
      studentName: '',
      courseTitle: '',
      issueDate: new Date().toISOString().split('T')[0],
      grade: 'A+ (Distinction)',
      branchCode: 'EMAX/EK91131',
      status: 'valid',
    }, ...p]);
  };
  const update = (i, k, v) => setItems((p) => { const n = [...p]; n[i] = { ...n[i], [k]: v }; return n; });
  const remove = (i) => setItems((p) => p.filter((_, idx) => idx !== i));

  const save = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/certificates', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items }) });
      const json = await res.json();
      if (json.success) { setItems(json.data || items); showToast(json.message); }
      else showToast(json.error || 'Save failed', 'error');
    } catch (err) { showToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-card p-12 text-center text-xs text-slate-400"><CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />Loading Certificates Registry...</div>;

  return (
    <form onSubmit={save} className="space-y-5">
      {toast && (
        <div className={`fixed top-20 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)}><X size={13} weight="bold" /></button>
        </div>
      )}

      <div className="admin-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Certificate Verification Registry</h2>
          <p className="text-xs text-slate-500">Issue, revoke, or edit student certificate codes verified live on <code>/verify.html</code>.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/verify.html" target="_blank" rel="noopener noreferrer" className="admin-btn-secondary py-2 px-3 text-xs"><ArrowSquareOut size={14} /><span>Open Verify Page</span></a>
          <button type="button" onClick={addCert} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0a1128] text-white text-xs font-bold cursor-pointer"><Plus size={14} weight="bold" />Issue Certificate</button>
          <button type="submit" disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : 'Save Registry'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {items.map((c, i) => (
          <div key={c.id || i} className="admin-card p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
              <div className="md:col-span-3 min-w-0">
                <label className="admin-label">Certificate Code *</label>
                <input
                  type="text"
                  value={c.certificateCode || ''}
                  onChange={(e) => update(i, 'certificateCode', e.target.value)}
                  className="admin-input w-full font-mono font-bold text-xs uppercase"
                  placeholder="WL-2026-0001"
                />
              </div>
              <div className="md:col-span-4 min-w-0">
                <label className="admin-label">Student Name *</label>
                <input
                  type="text"
                  value={c.studentName || ''}
                  onChange={(e) => update(i, 'studentName', e.target.value)}
                  className="admin-input w-full font-semibold text-xs"
                  placeholder="e.g. Pooja Verma"
                />
              </div>
              <div className="md:col-span-5 min-w-0">
                <label className="admin-label">Course Title</label>
                <input
                  type="text"
                  value={c.courseTitle || ''}
                  onChange={(e) => update(i, 'courseTitle', e.target.value)}
                  className="admin-input w-full text-xs"
                  placeholder="e.g. Diploma in Data Analysis"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3.5 items-end pt-3 border-t border-slate-100">
              <div className="md:col-span-4 min-w-0">
                <label className="admin-label">Grade / Result</label>
                <input
                  type="text"
                  value={c.grade || ''}
                  onChange={(e) => update(i, 'grade', e.target.value)}
                  className="admin-input w-full text-xs"
                  placeholder="e.g. A+ (Distinction)"
                />
              </div>
              <div className="md:col-span-3 min-w-0">
                <label className="admin-label">Issue Date</label>
                <input
                  type="date"
                  value={c.issueDate || ''}
                  onChange={(e) => update(i, 'issueDate', e.target.value)}
                  className="admin-input w-full text-xs"
                />
              </div>
              <div className="md:col-span-2 min-w-0">
                <label className="admin-label">Branch Code</label>
                <input
                  type="text"
                  value={c.branchCode || 'EMAX/EK91131'}
                  onChange={(e) => update(i, 'branchCode', e.target.value)}
                  className="admin-input w-full font-mono text-xs"
                />
              </div>
              <div className="md:col-span-2 min-w-0">
                <label className="admin-label">Status</label>
                <select
                  value={c.status || 'valid'}
                  onChange={(e) => update(i, 'status', e.target.value)}
                  className={`admin-input w-full text-xs font-bold border cursor-pointer ${
                    c.status === 'revoked'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  <option value="valid">Valid</option>
                  <option value="revoked">Revoked</option>
                </select>
              </div>
              <div className="md:col-span-1 flex sm:justify-end">
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="w-full md:w-10 h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition cursor-pointer shrink-0"
                  title="Delete Certificate"
                  aria-label="Delete Certificate"
                >
                  <Trash size={15} weight="bold" />
                  <span className="md:hidden text-xs font-bold">Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="admin-card p-10 text-center text-xs text-slate-400">
            No certificates added yet. Click <strong>Issue Certificate</strong> above to create one.
          </div>
        )}
      </div>
    </form>
  );
}
