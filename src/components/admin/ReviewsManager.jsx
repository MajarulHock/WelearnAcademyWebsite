'use client';
import React, { useState, useEffect } from 'react';
import {
  FloppyDisk,
  Plus,
  Trash,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  ArrowSquareOut,
  X,
} from './AdminIcons';

const STATUS_TABS = [
  { id: 'pending', label: 'Pending Review' },
  { id: 'approved', label: 'Approved (Live)' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'all', label: 'All Reviews' },
];

export default function ReviewsManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState('pending');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/reviews?all=1', { cache: 'no-store' });
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setItems(json.data);
          // If no pending items, open Approved so the user immediately sees live reviews
          if (!json.data.some((r) => r.status === 'pending')) setTab('approved');
        }
      } catch (err) {
        showToast('Failed to load reviews: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = async (nextItems, message) => {
    setSaving(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: nextItems }),
      });
      const json = await res.json();
      if (json.success) {
        setItems(json.data || nextItems);
        showToast(message || json.message || 'Reviews updated!');
      } else {
        showToast(json.error || 'Failed to save reviews', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateField = (id, key, value) => {
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  };

  const setStatus = async (id, status) => {
    const next = items.map((r) => (r.id === id ? { ...r, status } : r));
    setItems(next);
    await persist(next, status === 'approved' ? 'Review approved & LIVE on website!' : `Review marked as ${status}.`);
  };

  const removeItem = async (id) => {
    const next = items.filter((r) => r.id !== id);
    setItems(next);
    await persist(next, 'Review deleted.');
  };

  const addReview = () => {
    const newItem = {
      id: `rev-${Date.now()}`,
      name: 'New Student',
      initials: 'NS',
      avatarBg: 'bg-blue-900',
      role: 'Course Graduate',
      email: '',
      rating: 5,
      tag: 'Verified Student',
      quote: 'Write the student review here...',
      status: 'approved',
      createdAt: new Date().toISOString(),
    };
    setItems((prev) => [newItem, ...prev]);
    setTab('approved');
  };

  if (loading) {
    return (
      <div className="admin-card p-12 text-center text-slate-400 text-xs">
        <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
        Loading Reviews &amp; Testimonials...
      </div>
    );
  }

  const counts = {
    pending: items.filter((r) => r.status === 'pending').length,
    approved: items.filter((r) => r.status === 'approved').length,
    rejected: items.filter((r) => r.status === 'rejected').length,
    all: items.length,
  };
  const visible = tab === 'all' ? items : items.filter((r) => r.status === tab);

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`fixed top-20 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${
            toast.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} className="ml-1 opacity-60 hover:opacity-100"><X size={13} weight="bold" /></button>
        </div>
      )}

      {/* Header */}
      <div className="admin-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Reviews &amp; Testimonials Moderation</h2>
          <p className="text-xs text-slate-500">Visitors can submit reviews on the website. Every submission waits here for your approval before appearing publicly — and you can edit any detail.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href="/#testimonials" target="_blank" rel="noopener noreferrer" className="admin-btn-secondary py-2 px-3 text-xs">
            <ArrowSquareOut size={14} />
            <span>View Live Reviews</span>
          </a>
          <button type="button" onClick={addReview} className="inline-flex items-center gap-1.5 py-2 px-3 rounded-xl bg-[#0a1128] text-white text-xs font-bold cursor-pointer">
            <Plus size={14} weight="bold" />
            <span>Add Review</span>
          </button>
          <button type="button" onClick={() => persist(items)} disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : 'Save All Edits'}</span>
          </button>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 transition cursor-pointer ${
                active ? 'bg-[#0a1128] text-white border-[#0a1128]' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <span>{t.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${active ? 'bg-white/20 text-white' : t.id === 'pending' && counts.pending > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                {counts[t.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cards */}
      {visible.length === 0 ? (
        <div className="admin-card p-10 text-center text-xs text-slate-400">
          No {tab === 'all' ? '' : tab} reviews right now.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((r) => (
            <div key={r.id} className="admin-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                    r.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    r.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                    'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {r.status}
                  </span>
                  {r.email && <span className="text-[11px] text-slate-400">📧 {r.email}</span>}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {r.status !== 'approved' && (
                    <button type="button" onClick={() => setStatus(r.id, 'approved')} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer">
                      ✓ Approve &amp; Publish
                    </button>
                  )}
                  {r.status !== 'rejected' && (
                    <button type="button" onClick={() => setStatus(r.id, 'rejected')} className="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold cursor-pointer">
                      Hide / Reject
                    </button>
                  )}
                  <button type="button" onClick={() => removeItem(r.id)} className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 cursor-pointer" title="Delete Review">
                    <Trash size={14} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="admin-label">Reviewer Name</label>
                  <input type="text" value={r.name || ''} onChange={(e) => updateField(r.id, 'name', e.target.value)} className="admin-input font-semibold text-xs" />
                </div>
                <div>
                  <label className="admin-label">Role / Course</label>
                  <input type="text" value={r.role || ''} onChange={(e) => updateField(r.id, 'role', e.target.value)} className="admin-input text-xs" />
                </div>
                <div>
                  <label className="admin-label">Highlight Tag</label>
                  <input type="text" value={r.tag || ''} onChange={(e) => updateField(r.id, 'tag', e.target.value)} className="admin-input text-xs" />
                </div>
                <div>
                  <label className="admin-label">Star Rating</label>
                  <select value={r.rating || 5} onChange={(e) => updateField(r.id, 'rating', Number(e.target.value))} className="admin-input bg-white text-xs font-bold">
                    <option value={5}>★★★★★ (5)</option>
                    <option value={4}>★★★★☆ (4)</option>
                    <option value={3}>★★★☆☆ (3)</option>
                    <option value={2}>★★☆☆☆ (2)</option>
                    <option value={1}>★☆☆☆☆ (1)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="admin-label">Review Quote</label>
                <textarea rows={2} value={r.quote || ''} onChange={(e) => updateField(r.id, 'quote', e.target.value)} className="admin-input text-xs" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
