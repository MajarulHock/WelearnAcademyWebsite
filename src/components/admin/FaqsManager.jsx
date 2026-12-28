'use client';
import React, { useState, useEffect } from 'react';
import { FloppyDisk, Plus, Trash, CheckCircle, WarningCircle, CircleNotch, X } from './AdminIcons';

export default function FaqsManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    fetch('/api/faqs', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => { if (json.success && Array.isArray(json.data)) setItems(json.data); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const addFaq = () => setItems((p) => [{ id: `faq-${Date.now()}`, question: '', answer: '', category: 'General', enabled: true }, ...p]);
  const update = (i, k, v) => setItems((p) => { const n = [...p]; n[i] = { ...n[i], [k]: v }; return n; });
  const remove = (i) => setItems((p) => p.filter((_, idx) => idx !== i));

  const save = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/faqs', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items }) });
      const json = await res.json();
      if (json.success) { setItems(json.data || items); showToast(json.message); }
      else showToast(json.error || 'Save failed', 'error');
    } catch (err) { showToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-card p-12 text-center text-xs text-slate-400"><CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />Loading FAQs...</div>;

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
          <h2 className="text-base font-extrabold text-slate-900">FAQ Manager (with SEO Schema Sync)</h2>
          <p className="text-xs text-slate-500">Add, edit, or hide FAQs — automatically published as Google FAQPage rich-result structured data.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={addFaq} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0a1128] text-white text-xs font-bold cursor-pointer"><Plus size={14} weight="bold" />Add FAQ</button>
          <button type="submit" disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : 'Save FAQs Live'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((f, i) => (
          <div key={f.id || i} className={`admin-card p-4 space-y-2.5 ${f.enabled === false ? 'opacity-60' : ''}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold cursor-pointer">
                  <input type="checkbox" checked={f.enabled !== false} onChange={(e) => update(i, 'enabled', e.target.checked)} className="accent-emerald-600" />
                  <span>{f.enabled === false ? 'Hidden' : 'Visible'}</span>
                </label>
                <input type="text" value={f.category || 'General'} onChange={(e) => update(i, 'category', e.target.value)} className="admin-input w-32 py-1 text-[11px]" placeholder="Category" />
              </div>
              <button type="button" onClick={() => remove(i)} className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 cursor-pointer"><Trash size={14} /></button>
            </div>
            <input type="text" value={f.question || ''} onChange={(e) => update(i, 'question', e.target.value)} className="admin-input font-semibold text-xs" placeholder="Question..." />
            <textarea rows={2} value={f.answer || ''} onChange={(e) => update(i, 'answer', e.target.value)} className="admin-input text-xs" placeholder="Answer..." />
          </div>
        ))}
      </div>
    </form>
  );
}
