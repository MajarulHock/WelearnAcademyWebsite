'use client';
import React, { useState, useEffect } from 'react';
import { FloppyDisk, CheckCircle, WarningCircle, CircleNotch, X } from './AdminIcons';

export default function WhatsAppTemplatesManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({
    whatsappNumber: '918100492454',
    floatingMessage: '',
    courseInquiryTemplate: '',
    contactPageMessage: '',
    headerMessage: '',
    footerMessage: '',
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    fetch('/api/whatsapp-templates', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => { if (json.success && json.data) setForm((p) => ({ ...p, ...json.data })); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/whatsapp-templates', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await res.json();
      if (json.success) { setForm((p) => ({ ...p, ...json.data })); showToast(json.message); }
      else showToast(json.error || 'Save failed', 'error');
    } catch (err) { showToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-card p-12 text-center text-xs text-slate-400"><CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />Loading WhatsApp Templates...</div>;

  return (
    <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
      {toast && (
        <div className={`fixed top-20 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)}><X size={13} weight="bold" /></button>
        </div>
      )}

      <div className="admin-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">WhatsApp Quick Message Templates</h2>
          <p className="text-xs text-slate-500">Customize the pre-filled WhatsApp chat message sent when visitors click any WhatsApp button across the website.</p>
        </div>
        <div>
          <label className="admin-label">WhatsApp Business Number (with country code, digits only)</label>
          <input type="text" value={form.whatsappNumber} onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))} className="admin-input font-mono" placeholder="918100492454" />
        </div>
        <div>
          <label className="admin-label">Floating WhatsApp Button Message</label>
          <textarea rows={2} value={form.floatingMessage} onChange={(e) => setForm((p) => ({ ...p, floatingMessage: e.target.value }))} className="admin-input text-xs" />
        </div>
        <div>
          <label className="admin-label">Course Inquiry Template (use {'{course}'} placeholder)</label>
          <textarea rows={2} value={form.courseInquiryTemplate} onChange={(e) => setForm((p) => ({ ...p, courseInquiryTemplate: e.target.value }))} className="admin-input text-xs" />
        </div>
        <div>
          <label className="admin-label">Contact Page Button Message</label>
          <textarea rows={2} value={form.contactPageMessage} onChange={(e) => setForm((p) => ({ ...p, contactPageMessage: e.target.value }))} className="admin-input text-xs" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className="admin-label">Top Header Bar Message</label><input type="text" value={form.headerMessage} onChange={(e) => setForm((p) => ({ ...p, headerMessage: e.target.value }))} className="admin-input text-xs" /></div>
          <div><label className="admin-label">Footer Button Message</label><input type="text" value={form.footerMessage} onChange={(e) => setForm((p) => ({ ...p, footerMessage: e.target.value }))} className="admin-input text-xs" /></div>
        </div>
        <button type="submit" disabled={saving} className="admin-btn-primary w-full py-3 text-sm">
          {saving ? <CircleNotch size={16} className="animate-spin" /> : <FloppyDisk size={16} weight="bold" />}
          <span>{saving ? 'Saving...' : 'Save WhatsApp Templates Live'}</span>
        </button>
      </div>
    </form>
  );
}
