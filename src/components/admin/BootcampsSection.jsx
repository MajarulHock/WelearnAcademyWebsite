'use client';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  FluentIcon,
  FLUENT_ICONS,
  Plus,
  PencilSimple,
  Trash,
  X,
  FloppyDisk,
  ArrowsClockwise,
  CircleNotch,
  CheckCircle,
  WarningCircle,
} from './AdminIcons';
import ImageUploader from './ImageUploader';
import { hasPermission, PERMISSIONS } from '@/lib/rbac';

export default function BootcampsSection({ refreshStats, currentUser }) {
  const role = currentUser?.role;
  const canCreate = hasPermission(role, PERMISSIONS.BOOTCAMPS_CREATE);
  const canFullEdit = hasPermission(role, PERMISSIONS.BOOTCAMPS_EDIT);
  const canContentEdit = hasPermission(role, PERMISSIONS.BOOTCAMPS_EDIT_CONTENT);
  const canEdit = canFullEdit || canContentEdit;
  const canDelete = hasPermission(role, PERMISSIONS.BOOTCAMPS_DELETE);

  const [bootcamps, setBootcamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingBootcamp, setEditingBootcamp] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    duration: '4 Weeks',
    seats: '25',
    price: '299',
    description: '',
    status: 'Active',
    image_url: '/images/Artificial-Intelligence-bootcamp.png',
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchBootcamps = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/bootcamps');
      const data = await res.json();
      if (data.success) setBootcamps(data.data);
    } catch (err) {
      showToast('Failed to load bootcamps: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBootcamps();
  }, []);

  const handleEditClick = (b) => {
    setEditingBootcamp(b);
    setFormData({
      title: b.title || '',
      duration: b.duration || '4 Weeks',
      seats: b.seats?.toString() || '25',
      price: b.price?.toString() || '299',
      description: b.description || '',
      status: b.status || 'Active',
      image_url: b.image_url || '/images/Artificial-Intelligence-bootcamp.png',
    });
    setShowModal(true);
  };

  const handleCreateClick = () => {
    setEditingBootcamp(null);
    setFormData({
      title: '',
      duration: '4 Weeks',
      seats: '25',
      price: '299',
      description: '',
      status: 'Active',
      image_url: '/images/Artificial-Intelligence-bootcamp.png',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/bootcamps', {
        method: editingBootcamp ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingBootcamp ? { id: editingBootcamp.id, ...formData } : formData),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Bootcamp saved!');
        setShowModal(false);
        fetchBootcamps();
        refreshStats?.();
      } else {
        showToast(data.error || 'Failed to save bootcamp', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete bootcamp "${title}"?`)) return;
    try {
      const res = await fetch(`/api/bootcamps?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Bootcamp deleted.');
        fetchBootcamps();
        refreshStats?.();
      } else {
        showToast(data.error || 'Delete failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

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
      <div className="admin-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-200/70 flex items-center justify-center shrink-0">
            <FluentIcon name={FLUENT_ICONS.bootcamps} size={26} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Intensive Bootcamps</h2>
            <p className="text-xs text-slate-500">
              {canFullEdit ? 'Create, edit, and manage weekend cohorts.' : canContentEdit ? 'Content Editor mode: update titles, descriptions & images.' : 'Read-only view.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={fetchBootcamps} className="admin-btn-secondary">
            <ArrowsClockwise size={14} weight="bold" />
            <span>Refresh</span>
          </button>
          {canCreate && (
            <button type="button" onClick={handleCreateClick} className="admin-btn-primary">
              <Plus size={14} weight="bold" />
              <span>Add Bootcamp</span>
            </button>
          )}
        </div>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="admin-card p-12 text-center text-slate-400 text-xs">
          <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
          Loading bootcamps...
        </div>
      ) : bootcamps.length === 0 ? (
        <div className="admin-card p-12 text-center text-slate-400 text-xs">No bootcamps found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {bootcamps.map((b) => (
            <div key={b.id} className="admin-card overflow-hidden flex flex-col group hover:shadow-md transition-all">
              <div className="h-44 bg-slate-900 relative overflow-hidden">
                <img
                  src={b.image_url || '/images/Artificial-Intelligence-bootcamp.png'}
                  alt={b.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => { e.currentTarget.src = '/images/Artificial-Intelligence-bootcamp.png'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <span className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold border backdrop-blur ${
                  b.status === 'Active' ? 'bg-emerald-500/90 text-white border-emerald-400' : 'bg-slate-800/80 text-slate-200 border-slate-600'
                }`}>
                  {b.status}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col gap-3">
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{b.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 flex-1">{b.description}</p>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
                  <div className="bg-slate-50 rounded-xl p-2">
                    <div className="text-[10px] text-slate-400 font-semibold">Duration</div>
                    <div className="text-xs font-bold text-slate-800">{b.duration}</div>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-2">
                    <div className="text-[10px] text-slate-400 font-semibold">Seats</div>
                    <div className="text-xs font-bold text-slate-800">{b.seats}</div>
                  </div>
                  <div className="bg-orange-50 rounded-xl p-2">
                    <div className="text-[10px] text-orange-500 font-semibold">Fee</div>
                    <div className="text-xs font-bold text-orange-700">₹{b.price}</div>
                  </div>
                </div>

                {(canEdit || canDelete) && (
                  <div className="flex items-center justify-end gap-2 pt-2">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => handleEditClick(b)}
                        className="admin-btn-secondary py-1.5 px-3 text-[11px]"
                      >
                        <PencilSimple size={13} weight="bold" />
                        <span>{canFullEdit ? 'Edit' : 'Edit Content'}</span>
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(b.id, b.title)}
                        className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
                        title="Delete Bootcamp"
                      >
                        <Trash size={14} weight="bold" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal (Portal so it is never clipped by layout transforms/overflow) */}
      {showModal && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[120] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#0a1128] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <FluentIcon name={FLUENT_ICONS.bootcamps} size={22} />
                <h3 className="text-sm font-bold">
                  {editingBootcamp ? (canFullEdit ? 'Edit Bootcamp' : 'Edit Bootcamp Content') : 'Add New Bootcamp'}
                </h3>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition" aria-label="Close modal">
                <X size={18} weight="bold" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="admin-label">Bootcamp Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="admin-input"
                />
              </div>

              {canFullEdit && (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="admin-label">Duration</label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Seats</label>
                    <input
                      type="number"
                      value={formData.seats}
                      onChange={(e) => setFormData({ ...formData, seats: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Fee (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="admin-label">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="admin-input"
                />
              </div>

              {canFullEdit && (
                <div>
                  <label className="admin-label">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="admin-input"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Upcoming">Upcoming</option>
                  </select>
                </div>
              )}

              <ImageUploader
                value={formData.image_url}
                onChange={(url) => setFormData({ ...formData, image_url: url })}
                label="Bootcamp Banner"
              />
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
                <button type="button" onClick={() => setShowModal(false)} className="admin-btn-secondary">Cancel</button>
                <button type="submit" disabled={submitting} className="admin-btn-primary">
                  <FloppyDisk size={14} weight="bold" />
                  <span>{submitting ? 'Saving...' : 'Save Bootcamp'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
