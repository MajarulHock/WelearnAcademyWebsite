'use client';
import React, { useState, useEffect, useRef } from 'react';
import { FloppyDisk, Plus, Trash, CloudArrowUp, CheckCircle, WarningCircle, CircleNotch, X } from './AdminIcons';

export default function EventsManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState([]);
  const [toast, setToast] = useState(null);
  const fileRef = useRef(null);
  const idxRef = useRef(-1);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    fetch('/api/events', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => { if (json.success && Array.isArray(json.data)) setItems(json.data); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const addEvent = () => setItems((p) => [{ id: `evt-${Date.now()}`, title: '', date: new Date().toISOString().split('T')[0], time: '11:00 AM - 2:00 PM', venue: 'WeLearn Amtala Campus', category: 'Workshop', seats: 40, description: '', imageUrl: '/images/hero_banner2.png', status: 'Upcoming' }, ...p]);
  const update = (i, k, v) => setItems((p) => { const n = [...p]; n[i] = { ...n[i], [k]: v }; return n; });
  const remove = (i) => setItems((p) => p.filter((_, idx) => idx !== i));

  const uploadImg = async (e) => {
    const file = e.target.files?.[0];
    const i = idxRef.current;
    if (!file || i < 0) return;
    try {
      const fd = new FormData(); fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success && json.url) { update(i, 'imageUrl', json.url); showToast('Event image uploaded!'); }
      else showToast(json.error || 'Upload failed', 'error');
    } catch (err) { showToast(err.message, 'error'); }
    finally { e.target.value = ''; }
  };

  const save = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/events', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items }) });
      const json = await res.json();
      if (json.success) { setItems(json.data || items); showToast(json.message); }
      else showToast(json.error || 'Save failed', 'error');
    } catch (err) { showToast(err.message, 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-card p-12 text-center text-xs text-slate-400"><CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />Loading Events &amp; Workshops...</div>;

  return (
    <form onSubmit={save} className="space-y-5">
      <input ref={fileRef} type="file" accept="image/*" onChange={uploadImg} className="hidden" />
      {toast && (
        <div className={`fixed top-20 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)}><X size={13} weight="bold" /></button>
        </div>
      )}

      <div className="admin-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Events, Workshops &amp; Seminars Manager</h2>
          <p className="text-xs text-slate-500">Schedule upcoming seminars, hackathons, and free workshops with seat limits.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={addEvent} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0a1128] text-white text-xs font-bold cursor-pointer"><Plus size={14} weight="bold" />Add Event</button>
          <button type="submit" disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : 'Save Events'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {items.map((ev, i) => (
          <div key={ev.id || i} className="admin-card p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3 space-y-2">
              <div className="h-32 rounded-xl bg-slate-900 overflow-hidden"><img src={ev.imageUrl} alt={ev.title} className="w-full h-full object-cover" /></div>
              <button type="button" onClick={() => { idxRef.current = i; fileRef.current?.click(); }} className="w-full py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"><CloudArrowUp size={13} />Upload Poster</button>
            </div>
            <div className="md:col-span-9 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <select value={ev.status || 'Upcoming'} onChange={(e) => update(i, 'status', e.target.value)} className="admin-input w-36 bg-white py-1 text-xs font-bold">
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                  <option value="Draft">Draft</option>
                </select>
                <button type="button" onClick={() => remove(i)} className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 cursor-pointer"><Trash size={14} /></button>
              </div>
              <input type="text" value={ev.title || ''} onChange={(e) => update(i, 'title', e.target.value)} className="admin-input font-semibold text-xs" placeholder="Event title" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <input type="date" value={ev.date || ''} onChange={(e) => update(i, 'date', e.target.value)} className="admin-input text-xs" />
                <input type="text" value={ev.time || ''} onChange={(e) => update(i, 'time', e.target.value)} className="admin-input text-xs" placeholder="Time" />
                <input type="text" value={ev.category || ''} onChange={(e) => update(i, 'category', e.target.value)} className="admin-input text-xs" placeholder="Workshop" />
                <input type="number" value={ev.seats ?? 40} onChange={(e) => update(i, 'seats', Number(e.target.value))} className="admin-input text-xs" placeholder="Seats" />
              </div>
              <input type="text" value={ev.venue || ''} onChange={(e) => update(i, 'venue', e.target.value)} className="admin-input text-xs" placeholder="Venue" />
              <textarea rows={2} value={ev.description || ''} onChange={(e) => update(i, 'description', e.target.value)} className="admin-input text-xs" placeholder="Event description..." />
            </div>
          </div>
        ))}
      </div>
    </form>
  );
}
