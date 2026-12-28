'use client';
import React, { useState } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  ArrowsClockwise,
  CheckCircle,
  WarningCircle,
} from './AdminIcons';

export default function DatabaseSection({ stats, refreshStats }) {
  const [initializing, setInitializing] = useState(false);
  const [initResult, setInitResult] = useState(null);

  const handleInitDatabase = async () => {
    setInitializing(true);
    setInitResult(null);
    try {
      const res = await fetch('/api/db/init', { method: 'POST' });
      const data = await res.json();
      setInitResult(data);
      refreshStats?.();
    } catch (err) {
      setInitResult({ success: false, error: err.message });
    } finally {
      setInitializing(false);
    }
  };

  const tables = [
    { name: 'courses', count: `${stats?.totalCourses ?? 0} records`, icon: FLUENT_ICONS.courses },
    { name: 'students', count: `${stats?.totalStudents ?? 0} records`, icon: FLUENT_ICONS.students },
    { name: 'bootcamps', count: `${stats?.totalBootcamps ?? 0} records`, icon: FLUENT_ICONS.bootcamps },
    { name: 'about_info', count: '1 master record', icon: FLUENT_ICONS.about },
    { name: 'admin_users', count: `${stats?.totalUsers ?? 0} active users`, icon: FLUENT_ICONS.users },
    { name: 'admin_audit_logs', count: 'Active trail', icon: FLUENT_ICONS.audit },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="admin-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
            <FluentIcon name={FLUENT_ICONS.database} size={28} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">MySQL Database & System Diagnostics</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verify table schemas, run safe RBAC seed synchronization, and inspect live connection status.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleInitDatabase}
          disabled={initializing}
          className="admin-btn-dark shrink-0"
        >
          <ArrowsClockwise size={15} weight="bold" className={initializing ? 'animate-spin' : ''} />
          <span>{initializing ? 'Syncing Schema...' : 'Verify & Seed Database'}</span>
        </button>
      </div>

      {initResult && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-start gap-3 ${
            initResult.success
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {initResult.success ? (
            <CheckCircle size={20} weight="fill" className="text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <WarningCircle size={20} weight="fill" className="text-rose-600 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="font-bold">
              {initResult.success ? 'Database Setup Verified' : 'Database Operation Failed'}
            </div>
            <p className="mt-0.5">{initResult.message || initResult.error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Connection Status */}
        <div className="admin-card overflow-hidden">
          <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
              <FluentIcon name={FLUENT_ICONS.settings} size={18} />
              Connection Status
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                stats?.dbConnected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {stats?.dbConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          <div className="p-5 divide-y divide-slate-100 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Active Database</span>
              <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                {stats?.dbName || 'we_learn'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Connection Mode</span>
              <span className="font-semibold text-slate-700">Pooled Relational DB</span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Access Control</span>
              <span className="font-semibold text-emerald-700">6-Role Server-Side RBAC</span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Config Source</span>
              <span className="font-mono text-slate-600">.env (server-only)</span>
            </div>
          </div>
        </div>

        {/* Managed Tables */}
        <div className="admin-card overflow-hidden">
          <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
              <FluentIcon name={FLUENT_ICONS.chart} size={18} />
              Managed Tables
            </span>
            <span className="text-[11px] text-slate-400">6 tables</span>
          </div>

          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {tables.map((t) => (
              <div
                key={t.name}
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80"
              >
                <FluentIcon name={t.icon} size={22} />
                <div className="min-w-0">
                  <div className="font-mono text-[11px] font-bold text-slate-800 truncate">{t.name}</div>
                  <div className="text-[10px] text-slate-500">{t.count}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
