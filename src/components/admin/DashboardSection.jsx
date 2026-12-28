'use client';
import React from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  ArrowsClockwise,
  Plus,
  CaretRight,
} from './AdminIcons';
import { hasPermission, PERMISSIONS, getRoleMeta } from '@/lib/rbac';

const STATUS_STYLES = {
  Active: { bar: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  Completed: { bar: 'bg-indigo-500', pill: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  Pending: { bar: 'bg-amber-500', pill: 'bg-amber-50 text-amber-700 border-amber-200' },
  Inquiry: { bar: 'bg-sky-500', pill: 'bg-sky-50 text-sky-700 border-sky-200' },
  'Demo Request': { bar: 'bg-purple-500', pill: 'bg-purple-50 text-purple-700 border-purple-200' },
};

const ACTION_BADGE = {
  CREATE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  UPDATE: 'bg-blue-50 text-blue-700 border-blue-200',
  DELETE: 'bg-rose-50 text-rose-700 border-rose-200',
  LOGIN: 'bg-slate-100 text-slate-700 border-slate-200',
  LOGOUT: 'bg-slate-50 text-slate-500 border-slate-200',
  UPLOAD: 'bg-purple-50 text-purple-700 border-purple-200',
  DB_INIT: 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function DashboardSection({
  stats,
  refreshStats,
  setActiveSection,
  onOpenAddCourse,
  currentUser,
}) {
  const role = currentUser?.role;
  const roleMeta = currentUser?.roleMeta || getRoleMeta(role);

  const kpis = [
    {
      label: 'Published Courses',
      value: stats?.totalCourses ?? '—',
      sub: 'Live on catalog',
      icon: FLUENT_ICONS.courses,
      bg: 'from-blue-50 to-indigo-50/40',
      onClick: () => hasPermission(role, PERMISSIONS.COURSES_VIEW) && setActiveSection('courses'),
    },
    {
      label: 'Total Students',
      value: stats?.totalStudents ?? '—',
      sub: `${stats?.activeStudents ?? 0} currently active`,
      icon: FLUENT_ICONS.students,
      bg: 'from-emerald-50 to-teal-50/40',
      onClick: () => hasPermission(role, PERMISSIONS.STUDENTS_VIEW) && setActiveSection('students'),
    },
    {
      label: 'Active Bootcamps',
      value: stats?.totalBootcamps ?? '—',
      sub: 'Weekend & intensive',
      icon: FLUENT_ICONS.bootcamps,
      bg: 'from-orange-50 to-amber-50/40',
      onClick: () => hasPermission(role, PERMISSIONS.BOOTCAMPS_VIEW) && setActiveSection('bootcamps'),
    },
    {
      label: 'Active Staff Users',
      value: stats?.totalUsers ?? '—',
      sub: 'Across 6 RBAC roles',
      icon: FLUENT_ICONS.users,
      bg: 'from-rose-50 to-pink-50/40',
      onClick: () => hasPermission(role, PERMISSIONS.USERS_MANAGE) && setActiveSection('users'),
    },
  ];

  const totalStudents = Math.max(1, stats?.totalStudents || 0);
  const totalCourses = Math.max(1, stats?.totalCourses || 0);

  const quickActions = [
    {
      label: 'Add New Course',
      icon: FLUENT_ICONS.courses,
      onClick: onOpenAddCourse,
      allowed: hasPermission(role, PERMISSIONS.COURSES_CREATE),
    },
    {
      label: 'Manage Students',
      icon: FLUENT_ICONS.students,
      onClick: () => setActiveSection('students'),
      allowed: hasPermission(role, PERMISSIONS.STUDENTS_VIEW),
    },
    {
      label: 'Edit About Page',
      icon: FLUENT_ICONS.about,
      onClick: () => setActiveSection('about'),
      allowed: hasPermission(role, PERMISSIONS.ABOUT_EDIT),
    },
    {
      label: 'Manage Users & Roles',
      icon: FLUENT_ICONS.users,
      onClick: () => setActiveSection('users'),
      allowed: hasPermission(role, PERMISSIONS.USERS_MANAGE),
    },
    {
      label: 'Database & System',
      icon: FLUENT_ICONS.database,
      onClick: () => setActiveSection('database'),
      allowed: hasPermission(role, PERMISSIONS.DATABASE_MANAGE),
    },
  ].filter((a) => a.allowed);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0a1128] via-[#13204a] to-[#0a1128] text-white p-6 sm:p-7 shadow-lg">
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-[#f95738]/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold">
              <FluentIcon name={roleMeta.icon} size={15} />
              <span>{roleMeta.label}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Welcome back, {currentUser?.name || 'Admin'}
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              {roleMeta.description}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={refreshStats}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors"
            >
              <ArrowsClockwise size={15} weight="bold" />
              <span>Refresh</span>
            </button>
            {hasPermission(role, PERMISSIONS.COURSES_CREATE) && (
              <button
                type="button"
                onClick={onOpenAddCourse}
                className="admin-btn-primary"
              >
                <Plus size={15} weight="bold" />
                <span>New Course</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={card.onClick}
            className={`admin-card p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md bg-gradient-to-br ${card.bg} group`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                  {card.label}
                </div>
                <div className="text-3xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
                  {card.value}
                </div>
                <div className="text-[11px] text-slate-500 mt-1 font-medium">
                  {card.sub}
                </div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center transition-transform group-hover:scale-110">
                <FluentIcon name={card.icon} size={28} />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Quick Actions */}
      {quickActions.length > 0 && (
        <div className="admin-card p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2">
              Quick Actions
            </span>
            {quickActions.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={a.onClick}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-200 text-xs font-semibold text-slate-700 hover:text-orange-700 transition-all"
              >
                <FluentIcon name={a.icon} size={18} />
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Breakdown Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Student Status Distribution */}
        <div className="admin-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FluentIcon name={FLUENT_ICONS.chart} size={22} />
              <h3 className="text-sm font-bold text-slate-900">Student Pipeline</h3>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              {stats?.totalStudents ?? 0} total
            </span>
          </div>

          <div className="space-y-3">
            {(stats?.studentsByStatus || []).length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No student records yet.</p>
            ) : (
              stats.studentsByStatus.map((row) => {
                const pct = Math.round((row.count / totalStudents) * 100);
                const style = STATUS_STYLES[row.status] || { bar: 'bg-slate-400', pill: 'bg-slate-100 text-slate-700 border-slate-200' };
                return (
                  <div key={row.status} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold ${style.pill}`}>
                        {row.status || 'Unknown'}
                      </span>
                      <span className="font-bold text-slate-700">
                        {row.count} <span className="text-slate-400 font-medium">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${style.bar} transition-all duration-500`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Courses by Category */}
        <div className="admin-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FluentIcon name={FLUENT_ICONS.trophy} size={22} />
              <h3 className="text-sm font-bold text-slate-900">Courses by Category</h3>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              {stats?.totalCourses ?? 0} total
            </span>
          </div>

          <div className="space-y-3">
            {(stats?.coursesByCategory || []).length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No courses yet.</p>
            ) : (
              stats.coursesByCategory.map((row, idx) => {
                const pct = Math.round((row.count / totalCourses) * 100);
                const colors = ['bg-[#f95738]', 'bg-indigo-500', 'bg-sky-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500'];
                return (
                  <div key={row.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 truncate pr-2">{row.category}</span>
                      <span className="font-bold text-slate-800 shrink-0">
                        {row.count} <span className="text-slate-400 font-medium">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${colors[idx % colors.length]} transition-all duration-500`}
                        style={{ width: `${Math.max(5, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Students + Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {hasPermission(role, PERMISSIONS.STUDENTS_VIEW) && (
          <div className="admin-card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FluentIcon name={FLUENT_ICONS.students} size={20} />
                <h3 className="text-sm font-bold text-slate-900">Recent Students & Leads</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('students')}
                className="text-xs font-semibold text-[#f95738] hover:underline inline-flex items-center gap-0.5"
              >
                View all <CaretRight size={13} weight="bold" />
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {(stats?.recentStudents || []).length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">No recent students.</div>
              ) : (
                stats.recentStudents.map((s) => {
                  const st = STATUS_STYLES[s.status] || STATUS_STYLES.Inquiry;
                  return (
                    <div key={s.id} className="px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{s.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{s.course_enrolled}</div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right hidden sm:block">
                          <div className="text-[11px] font-bold text-slate-700">{s.progress_percentage || 0}%</div>
                          <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full bg-[#f95738] rounded-full" style={{ width: `${s.progress_percentage || 0}%` }} />
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${st.pill}`}>
                          {s.status}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        <div className="admin-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FluentIcon name={FLUENT_ICONS.audit} size={20} />
              <h3 className="text-sm font-bold text-slate-900">
                {hasPermission(role, PERMISSIONS.AUDIT_VIEW_ALL) ? 'Recent Activity' : 'Your Recent Activity'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('audit')}
              className="text-xs font-semibold text-[#f95738] hover:underline inline-flex items-center gap-0.5"
            >
              Open log <CaretRight size={13} weight="bold" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {(stats?.recentLogs || []).length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">No activity recorded yet.</div>
            ) : (
              stats.recentLogs.map((log) => (
                <div key={log.id} className="px-6 py-3 flex items-start justify-between gap-3 hover:bg-slate-50/70 transition-colors">
                  <div className="min-w-0">
                    <div className="text-xs text-slate-800 font-medium leading-snug">{log.summary}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      by <strong className="text-slate-600">{log.username}</strong> •{' '}
                      {new Date(log.created_at).toLocaleString()}
                    </div>
                  </div>
                  <span className={`shrink-0 px-2 py-0.5 rounded-md border text-[10px] font-bold ${ACTION_BADGE[log.action] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                    {log.action}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
