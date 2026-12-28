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
import ImageUploader from './ImageUploader';
import { hasPermission, PERMISSIONS } from '@/lib/rbac';

const DEFAULT_CATEGORIES = [
  'All',
  'AI & Automation',
  'Data & Analytics',
  'Web Development',
  'Finance & Taxation',
  'Digital Marketing',
  'IT Infrastructure',
  'Office & AI',
  'Bootcamps',
  'SmartIzen (Kids)',
  'Corporate Grooming',
];

export default function CoursesSection({ showAddModal, setShowAddModal, refreshStats, currentUser }) {
  const role = currentUser?.role;
  const canCreate = hasPermission(role, PERMISSIONS.COURSES_CREATE);
  const canFullEdit = hasPermission(role, PERMISSIONS.COURSES_EDIT);
  const canContentEdit = hasPermission(role, PERMISSIONS.COURSES_EDIT_CONTENT);
  const canEdit = canFullEdit || canContentEdit;
  const canDelete = hasPermission(role, PERMISSIONS.COURSES_DELETE);

  const [courses, setCourses] = useState([]);
  const [CATEGORIES, setCategories] = useState(DEFAULT_CATEGORIES);

  useEffect(() => {
    fetch('/api/categories', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setCategories(['All', ...json.data.map((c) => c.name).filter(Boolean)]);
        }
      })
      .catch(() => {});
  }, []);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [toast, setToast] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Web Development',
    duration: '12 Months',
    mode: 'Hybrid',
    price: '499',
    badge: 'JOB READY',
    badge_color: 'orange',
    salary_range: '₹4 - 10 LPA',
    rating: '4.8',
    enrolled_count: '0',
    description: '',
    topics: '',
    status: 'Published',
    image_url: '/images/hero_banner2.png',
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      const q = new URLSearchParams();
      if (search) q.append('search', search);
      if (categoryFilter !== 'All') q.append('category', categoryFilter);
      const res = await fetch(`/api/courses?${q.toString()}`);
      const data = await res.json();
      if (data.success) setCourses(data.data);
    } catch (err) {
      showToast('Failed to load courses: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleEditClick = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title || '',
      category: course.category || 'Web Development',
      duration: course.duration || '12 Months',
      mode: course.mode || 'Hybrid',
      price: course.price?.toString() || '499',
      badge: course.badge || 'JOB READY',
      badge_color: course.badge_color || 'orange',
      salary_range: course.salary_range || '₹4 - 10 LPA',
      rating: course.rating?.toString() || '4.8',
      enrolled_count: course.enrolled_count?.toString() || '0',
      description: course.description || '',
      topics: course.topics || '',
      status: course.status || 'Published',
      image_url: course.image_url || '/images/hero_banner2.png',
    });
    setShowAddModal(true);
  };

  const handleCreateClick = () => {
    setEditingCourse(null);
    setFormData({
      title: '',
      category: 'Web Development',
      duration: '12 Months',
      mode: 'Hybrid',
      price: '499',
      badge: 'JOB READY',
      badge_color: 'orange',
      salary_range: '₹4 - 10 LPA',
      rating: '4.8',
      enrolled_count: '0',
      description: '',
      topics: '',
      status: 'Published',
      image_url: '/images/hero_banner2.png',
    });
    setShowAddModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/courses', {
        method: editingCourse ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingCourse ? { id: editingCourse.id, ...formData } : formData),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Course saved!');
        setShowAddModal(false);
        setEditingCourse(null);
        fetchCourses();
        refreshStats?.();
      } else {
        showToast(data.error || 'Failed to save course', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete course "${course.title}"?`)) return;
    try {
      const res = await fetch(`/api/courses?id=${course.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Course deleted.');
        fetchCourses();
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
              placeholder="Search courses or topics..."
              className="admin-input pl-9"
            />
            <MagnifyingGlass size={15} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="admin-input sm:w-52"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={fetchCourses} className="admin-btn-secondary">
            <ArrowsClockwise size={14} weight="bold" />
            <span>Refresh</span>
          </button>
          {canCreate && (
            <button type="button" onClick={handleCreateClick} className="admin-btn-primary">
              <Plus size={14} weight="bold" />
              <span>Add Course</span>
            </button>
          )}
        </div>
      </div>

      {!canFullEdit && canContentEdit && (
        <div className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-center gap-2">
          <FluentIcon name={FLUENT_ICONS.edit} size={18} />
          <span>Content Editor mode: you can update course titles, descriptions, syllabus topics, and banner images.</span>
        </div>
      )}

      {/* Courses Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5 font-bold">Course</th>
                <th className="py-3.5 px-4 font-bold">Category</th>
                <th className="py-3.5 px-4 font-bold">Duration</th>
                <th className="py-3.5 px-4 font-bold">Salary</th>
                <th className="py-3.5 px-4 font-bold">Status</th>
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
                    Loading courses...
                  </td>
                </tr>
              ) : courses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">No courses found.</td>
                </tr>
              ) : (
                courses.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3 max-w-md">
                        <img
                          src={c.image_url || '/images/course-slide/computer.png'}
                          alt={c.title}
                          className="w-12 h-9 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-100"
                          onError={(e) => { e.currentTarget.src = '/images/course-slide/computer.png'; }}
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{c.title}</div>
                          <div className="text-[11px] text-slate-500">
                            ⭐ {c.rating} • {c.enrolled_count} enrolled • ₹{c.price}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold whitespace-nowrap">
                        {c.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{c.duration}</td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-700 whitespace-nowrap">{c.salary_range}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        c.status === 'Published'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    {(canEdit || canDelete) && (
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => handleEditClick(c)}
                              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                              title={canFullEdit ? 'Edit Course' : 'Edit Content & Image'}
                            >
                              <PencilSimple size={14} weight="bold" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDelete(c)}
                              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
                              title="Delete Course"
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

      {/* Add/Edit Modal (Portal so it is never clipped by layout transforms/overflow) */}
      {showAddModal && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[120] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => { setShowAddModal(false); setEditingCourse(null); }}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#0a1128] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <FluentIcon name={FLUENT_ICONS.courses} size={22} />
                <h3 className="text-sm font-bold">
                  {editingCourse ? (canFullEdit ? 'Edit Course' : 'Edit Course Content & Image') : 'Create New Course'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => { setShowAddModal(false); setEditingCourse(null); }}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition"
                aria-label="Close modal"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="admin-label">Course Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="admin-input font-semibold"
                  />
                </div>

                {canFullEdit && (
                  <>
                    <div>
                      <label className="admin-label">Category *</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="admin-input"
                      >
                        {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="admin-label">Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="admin-input"
                      >
                        <option value="Published">Published</option>
                        <option value="Draft">Draft</option>
                      </select>
                    </div>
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
                      <label className="admin-label">Mode</label>
                      <input
                        type="text"
                        value={formData.mode}
                        onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Price (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Salary Range</label>
                      <input
                        type="text"
                        value={formData.salary_range}
                        onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Badge Label</label>
                      <input
                        type="text"
                        value={formData.badge}
                        onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Badge Color</label>
                      <select
                        value={formData.badge_color}
                        onChange={(e) => setFormData({ ...formData, badge_color: e.target.value })}
                        className="admin-input"
                      >
                        {['orange', 'blue', 'purple', 'green', 'cyan', 'yellow', 'red'].map((col) => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="admin-label">Rating</label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={formData.rating}
                        onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Enrolled Count</label>
                      <input
                        type="number"
                        value={formData.enrolled_count}
                        onChange={(e) => setFormData({ ...formData, enrolled_count: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                  </>
                )}

                <div className="sm:col-span-2">
                  <label className="admin-label">Description</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="admin-input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="admin-label">Topics / Syllabus (comma separated)</label>
                  <textarea
                    rows={3}
                    value={formData.topics}
                    onChange={(e) => setFormData({ ...formData, topics: e.target.value })}
                    className="admin-input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <ImageUploader
                    value={formData.image_url}
                    onChange={(url) => setFormData({ ...formData, image_url: url })}
                    label="Course Banner Image"
                  />
                </div>
              </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingCourse(null); }}
                  className="admin-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="admin-btn-primary">
                  <FloppyDisk size={14} weight="bold" />
                  <span>{submitting ? 'Saving...' : editingCourse ? 'Update Course' : 'Publish Course'}</span>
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
