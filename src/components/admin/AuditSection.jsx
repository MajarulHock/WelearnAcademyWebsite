'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  MagnifyingGlass,
  ArrowsClockwise,
  CircleNotch,
} from './AdminIcons';
import { getRoleMeta } from '@/lib/rbac';

const ACTION_BADGE = {
  CREATE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  UPDATE: 'bg-blue-50 text-blue-700 border-blue-200',
  DELETE: 'bg-rose-50 text-rose-700 border-rose-200',
  LOGIN: 'bg-slate-100 text-slate-700 border-slate-200',
  LOGOUT: 'bg-slate-50 text-slate-500 border-slate-200',
  UPLOAD: 'bg-purple-50 text-purple-700 border-purple-200',
  DB_INIT: 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function AuditSection() {
  const [logs, setLogs] = useState([]);
  const [scope, setScope] = useState('own');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [entityFilter, setEntityFilter] = useState('All');

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      const q = new URLSearchParams();
      if (search) q.append('search', search);
      if (actionFilter !== 'All') q.append('action', actionFilter);
      if (entityFilter !== 'All') q.append('entity', entityFilter);

      const res = await fetch(`/api/audit?${q.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.data);
        setScope(data.scope || 'own');
      }
    } catch (err) {
      console.error('Audit fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [search, actionFilter, entityFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="admin-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search summary, user, or ID..."
              className="admin-input pl-9"
            />
            <MagnifyingGlass size={15} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="admin-input sm:w-40"
          >
            <option value="All">All Actions</option>
            {['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'UPLOAD', 'DB_INIT'].map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>

          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="admin-input sm:w-40"
          >
            <option value="All">All Entities</option>
            {['course', 'student', 'bootcamp', 'about', 'user', 'media', 'database', 'auth'].map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-600">
            Scope: {scope === 'all' ? 'All Users' : 'My Actions'}
          </span>
          <button type="button" onClick={fetchLogs} className="admin-btn-secondary">
            <ArrowsClockwise size={14} weight="bold" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Log Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5 font-bold">Time</th>
                <th className="py-3.5 px-4 font-bold">User</th>
                <th className="py-3.5 px-4 font-bold">Action</th>
                <th className="py-3.5 px-4 font-bold">Entity</th>
                <th className="py-3.5 px-5 font-bold">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
                    Loading audit logs...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <FluentIcon name={FLUENT_ICONS.audit} size={36} className="mb-2 opacity-70" />
                    <div className="text-slate-500 font-medium">No activity entries match your filters.</div>
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const roleMeta = getRoleMeta(log.user_role);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-5 text-slate-500 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-bold text-slate-800">{log.username || 'system'}</div>
                        <div className="text-[10px] text-slate-400">
                          {log.user_role === 'public' ? 'Public Form' : roleMeta.shortLabel}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${ACTION_BADGE[log.action] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono text-[11px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          {log.entity_type}{log.entity_id ? `:${log.entity_id}` : ''}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-slate-700 font-medium">{log.summary}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
