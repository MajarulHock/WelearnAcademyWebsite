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
  Power,
  Key,
  CheckCircle,
  WarningCircle,
  CircleNotch,
} from './AdminIcons';
import { ROLE_LIST, ROLE_META, getRoleMeta } from '@/lib/rbac';

export default function UsersSection({ currentUser, refreshStats }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [toast, setToast] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'admissions',
    is_active: true,
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const q = new URLSearchParams();
      if (search) q.append('search', search);
      if (roleFilter !== 'All') q.append('role', roleFilter);

      const res = await fetch(`/api/users?${q.toString()}`);
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
      } else {
        showToast(data.error || 'Failed to load users', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openCreate = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      username: '',
      email: '',
      password: '',
      role: 'admissions',
      is_active: true,
    });
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditingUser(u);
    setFormData({
      name: u.name || '',
      username: u.username || '',
      email: u.email || '',
      password: '',
      role: u.role || 'viewer',
      is_active: u.is_active !== false,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = editingUser
        ? {
            id: editingUser.id,
            name: formData.name,
            email: formData.email,
            role: formData.role,
            is_active: formData.is_active,
            ...(formData.password ? { password: formData.password } : {}),
          }
        : formData;

      const res = await fetch('/api/users', {
        method: editingUser ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Saved successfully');
        setShowModal(false);
        fetchUsers();
        refreshStats?.();
      } else {
        showToast(data.error || 'Action failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (u) => {
    try {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: u.id, is_active: !u.is_active }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`${u.username} is now ${!u.is_active ? 'Active' : 'Disabled'}.`);
        fetchUsers();
        refreshStats?.();
      } else {
        showToast(data.error || 'Failed to update status', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Permanently delete user "${u.username}" (${u.roleMeta?.label})?`)) return;
    try {
      const res = await fetch(`/api/users?id=${u.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'User deleted');
        fetchUsers();
        refreshStats?.();
      } else {
        showToast(data.error || 'Failed to delete user', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const selectedMeta = getRoleMeta(formData.role);

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          <span className="flex items-center gap-2">
            {toast.type === 'error' ? <WarningCircle size={16} weight="fill" /> : <CheckCircle size={16} weight="fill" />}
            {toast.message}
          </span>
          <button onClick={() => setToast(null)}><X size={15} weight="bold" /></button>
        </div>
      )}

      {/* Role Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {ROLE_LIST.map((rKey) => {
          const meta = ROLE_META[rKey];
          const count = users.filter((u) => u.role === rKey).length;
          const active = roleFilter === rKey;
          return (
            <button
              key={rKey}
              type="button"
              onClick={() => setRoleFilter(active ? 'All' : rKey)}
              className={`admin-card p-3.5 text-left transition-all ${
                active ? 'ring-2 ring-[#f95738] border-[#f95738]' : 'hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <FluentIcon name={meta.icon} size={22} />
                <span className="text-lg font-extrabold text-slate-900">{count}</span>
              </div>
              <div className="text-[11px] font-bold text-slate-800 truncate">{meta.shortLabel}</div>
              <div className="text-[10px] text-slate-400 truncate">{meta.permissions.length} perms</div>
            </button>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="admin-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, username, or email..."
              className="admin-input pl-9"
            />
            <MagnifyingGlass size={15} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="admin-input sm:w-52"
          >
            <option value="All">All Roles ({users.length})</option>
            {ROLE_LIST.map((k) => (
              <option key={k} value={k}>{ROLE_META[k].label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={fetchUsers} className="admin-btn-secondary">
            <ArrowsClockwise size={14} weight="bold" />
            <span>Refresh</span>
          </button>
          <button type="button" onClick={openCreate} className="admin-btn-primary">
            <Plus size={14} weight="bold" />
            <span>Add Staff User</span>
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5 font-bold">User</th>
                <th className="py-3.5 px-4 font-bold">Role</th>
                <th className="py-3.5 px-4 font-bold">Status</th>
                <th className="py-3.5 px-4 font-bold">Last Login</th>
                <th className="py-3.5 px-5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
                    Loading staff accounts...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">No users match your filter.</td>
                </tr>
              ) : (
                users.map((u) => {
                  const meta = u.roleMeta || getRoleMeta(u.role);
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                            <FluentIcon name={meta.icon} size={20} />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{u.name}</span>
                              {isSelf && (
                                <span className="px-1.5 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200 text-[9px] font-bold">
                                  YOU
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              <span className="font-mono text-slate-600">@{u.username}</span> • {u.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${meta.badgeClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            u.is_active
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-300'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${u.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          {u.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {u.last_login ? new Date(u.last_login).toLocaleString() : 'Never'}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(u)}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                            title="Edit User / Reset Password"
                          >
                            <PencilSimple size={14} weight="bold" />
                          </button>
                          {!isSelf && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(u)}
                                className={`p-2 rounded-lg border border-slate-200 transition-colors ${
                                  u.is_active
                                    ? 'text-slate-600 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
                                    : 'text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200'
                                }`}
                                title={u.is_active ? 'Disable Account' : 'Enable Account'}
                              >
                                <Power size={14} weight="bold" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(u)}
                                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
                                title="Delete User"
                              >
                                <Trash size={14} weight="bold" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal (Portal so it is never clipped by layout transforms/overflow) */}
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
                <FluentIcon name={FLUENT_ICONS.users} size={22} />
                <h3 className="text-sm font-bold">
                  {editingUser ? `Edit User — @${editingUser.username}` : 'Create Staff User'}
                </h3>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition" aria-label="Close modal">
                <X size={18} weight="bold" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="admin-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="admin-input"
                    placeholder="e.g. Riya Sen"
                  />
                </div>

                {!editingUser && (
                  <div>
                    <label className="admin-label">Username *</label>
                    <input
                      type="text"
                      required
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="admin-input font-mono"
                      placeholder="riya_counselor"
                    />
                  </div>
                )}

                <div className={editingUser ? 'sm:col-span-2' : ''}>
                  <label className="admin-label">Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="admin-input"
                    placeholder="riya@welearn.com"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="admin-label flex items-center gap-1.5">
                    <Key size={12} />
                    <span>{editingUser ? 'Reset Password (optional)' : 'Password * (min 6 chars)'}</span>
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="admin-input"
                    placeholder={editingUser ? 'Leave blank to keep current password' : 'Set a strong password'}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="admin-label">Assigned Role *</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="admin-input font-semibold"
                  >
                    {ROLE_LIST.map((rKey) => (
                      <option key={rKey} value={rKey}>{ROLE_META[rKey].label}</option>
                    ))}
                  </select>
                  <div className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                    <FluentIcon name={selectedMeta.icon} size={20} />
                    <div className="text-[11px] text-slate-600 leading-relaxed">
                      <strong className="text-slate-900">{selectedMeta.label}:</strong> {selectedMeta.description}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="rounded accent-[#f95738] w-4 h-4"
                    />
                    <span>Account active (user can sign in)</span>
                  </label>
                </div>
              </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
                <button type="button" onClick={() => setShowModal(false)} className="admin-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="admin-btn-primary">
                  <FloppyDisk size={14} weight="bold" />
                  <span>{submitting ? 'Saving...' : editingUser ? 'Save Changes' : 'Create User'}</span>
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
