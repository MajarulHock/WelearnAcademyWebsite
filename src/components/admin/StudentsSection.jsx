'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  FluentIcon,
  FLUENT_ICONS,
  Plus,
  MagnifyingGlass,
  PencilSimple,
  Trash,
  X,
  FloppyDisk,
  ArrowsClockwise,
  CircleNotch,
  CheckCircle,
  WarningCircle,
} from './AdminIcons';
import { hasPermission, PERMISSIONS } from '@/lib/rbac';

const STATUS_BADGE = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Inquiry: 'bg-sky-50 text-sky-700 border-sky-200',
  'Demo Request': 'bg-purple-50 text-purple-700 border-purple-200',
};

export default function StudentsSection({ refreshStats, currentUser }) {
  const role = currentUser?.role;
  const canCreate = hasPermission(role, PERMISSIONS.STUDENTS_CREATE);
  const canFullEdit = hasPermission(role, PERMISSIONS.STUDENTS_EDIT);
  const canProgressEdit = hasPermission(role, PERMISSIONS.STUDENTS_EDIT_PROGRESS);
  const canEdit = canFullEdit || canProgressEdit;
  const canDelete = hasPermission(role, PERMISSIONS.STUDENTS_DELETE);

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    course_enrolled: 'Diploma in Data Analysis',
    progress_percentage: '0',
    status: 'Active',
    registration_date: new Date().toISOString().split('T')[0],
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      const q = new URLSearchParams();
      if (search) q.append('search', search);
      if (statusFilter !== 'All') q.append('status', statusFilter);
      const res = await fetch(`/api/students?${q.toString()}`);
      const data = await res.json();
      if (data.success) setStudents(data.data);
    } catch (err) {
      showToast('Failed to load students: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleEditClick = (s) => {
    setEditingStudent(s);
    setFormData({
      name: s.name || '',
      email: s.email || '',
      phone: s.phone || '',
      course_enrolled: s.course_enrolled || '',
      progress_percentage: s.progress_percentage?.toString() || '0',
      status: s.status || 'Active',
      registration_date: s.registration_date
        ? new Date(s.registration_date).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
    });
    setShowModal(true);
  };

  const handleCreateClick = () => {
    setEditingStudent(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      course_enrolled: 'Diploma in Data Analysis',
      progress_percentage: '0',
      status: 'Active',
      registration_date: new Date().toISOString().split('T')[0],
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = editingStudent
        ? canFullEdit
          ? { id: editingStudent.id, ...formData }
          : { id: editingStudent.id, progress_percentage: formData.progress_percentage, status: formData.status }
        : formData;

      const res = await fetch('/api/students', {
        method: editingStudent ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Student saved!');
        setShowModal(false);
        fetchStudents();
        refreshStats?.();
      } else {
        showToast(data.error || 'Failed to save student', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`Delete student record for "${s.name}"?`)) return;
    try {
      const res = await fetch(`/api/students?id=${s.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Student deleted.');
        fetchStudents();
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

      {/* Toolbar */}
      <div className="admin-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone, or course..."
              className="admin-input pl-9"
            />
            <MagnifyingGlass size={15} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-input sm:w-44"
          >
            {['All', 'Active', 'Completed', 'Pending', 'Inquiry', 'Demo Request'].map((st) => (
              <option key={st} value={st}>{st === 'All' ? 'All Statuses' : st}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`/api/students/export?status=${encodeURIComponent(statusFilter)}`}
            download
            className="admin-btn-secondary"
            title="Export filtered students & leads as CSV"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Export CSV</span>
          </a>
          <button type="button" onClick={fetchStudents} className="admin-btn-secondary">
            <ArrowsClockwise size={14} weight="bold" />
            <span>Refresh</span>
          </button>
          {canCreate && (
            <button type="button" onClick={handleCreateClick} className="admin-btn-primary">
              <Plus size={14} weight="bold" />
              <span>Add Student</span>
            </button>
          )}
        </div>
      </div>

      {!canFullEdit && canProgressEdit && (
        <div className="px-4 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-medium flex items-center gap-2">
          <FluentIcon name={FLUENT_ICONS.briefcase} size={18} />
          <span>Instructor mode: you can update student progress percentage and status only.</span>
        </div>
      )}

      {/* Students Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5 font-bold">Student</th>
                <th className="py-3.5 px-4 font-bold">Course / Program</th>
                <th className="py-3.5 px-4 font-bold">Progress</th>
                <th className="py-3.5 px-4 font-bold">Status</th>
                <th className="py-3.5 px-4 font-bold">Registered</th>
                {(canEdit || canDelete) && (
                  <th className="py-3.5 px-5 font-bold text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">No student records match your filter.</td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900">{s.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {s.email}{s.phone ? ` • ${s.phone}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium max-w-xs truncate">
                      {s.course_enrolled}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${s.progress_percentage >= 100 ? 'bg-indigo-500' : 'bg-[#f95738]'}`}
                            style={{ width: `${Math.min(100, s.progress_percentage || 0)}%` }}
                          />
                        </div>
                        <span className="font-bold text-slate-700">{s.progress_percentage || 0}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold whitespace-nowrap ${STATUS_BADGE[s.status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {s.registration_date ? new Date(s.registration_date).toLocaleDateString() : '—'}
                    </td>
                    {(canEdit || canDelete) && (
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => handleEditClick(s)}
                              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                              title={canFullEdit ? 'Edit Student' : 'Update Progress'}
                            >
                              <PencilSimple size={14} weight="bold" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDelete(s)}
                              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
                              title="Delete Student"
                            >
                              <Trash size={14} weight="bold" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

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
                <FluentIcon name={FLUENT_ICONS.students} size={22} />
                <h3 className="text-sm font-bold">
                  {editingStudent ? (canFullEdit ? 'Edit Student' : `Update Progress — ${editingStudent.name}`) : 'Add New Student'}
                </h3>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition" aria-label="Close modal">
                <X size={18} weight="bold" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
              {canFullEdit && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="admin-label">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Email *</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Phone</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="admin-label">Course Enrolled</label>
                    <input
                      type="text"
                      value={formData.course_enrolled}
                      onChange={(e) => setFormData({ ...formData, course_enrolled: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Registration Date</label>
                    <input
                      type="date"
                      value={formData.registration_date}
                      onChange={(e) => setFormData({ ...formData, registration_date: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="admin-label">Progress % ({formData.progress_percentage}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.progress_percentage}
                    onChange={(e) => setFormData({ ...formData, progress_percentage: e.target.value })}
                    className="w-full accent-[#f95738] mt-2"
                  />
                </div>
                <div>
                  <label className="admin-label">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="admin-input"
                  >
                    {['Active', 'Completed', 'Pending', 'Inquiry', 'Demo Request'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
                <button type="button" onClick={() => setShowModal(false)} className="admin-btn-secondary">Cancel</button>
                <button type="submit" disabled={submitting} className="admin-btn-primary">
                  <FloppyDisk size={14} weight="bold" />
                  <span>{submitting ? 'Saving...' : 'Save'}</span>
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
