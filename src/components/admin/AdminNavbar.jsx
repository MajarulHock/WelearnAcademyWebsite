'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import {
  FluentIcon,
  FLUENT_ICONS,
  List,
  Plus,
  ArrowSquareOut,
  SignOut,
  Key,
  X,
  CircleNotch,
} from './AdminIcons';
import { hasPermission, PERMISSIONS, getRoleMeta } from '@/lib/rbac';

export default function AdminNavbar({
  activeRoute,
  onToggleMobileMenu,
  currentUser,
  onLogout,
}) {
  const roleMeta = currentUser?.roleMeta || getRoleMeta(currentUser?.role);
  const canCreateCourse = hasPermission(currentUser?.role, PERMISSIONS.COURSES_CREATE);
  const scope = activeRoute?.workspace || 'frontend';
  const [pwdOpen, setPwdOpen] = useState(false);
  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState(null);

  const handlePwdSubmit = async (e) => {
    e.preventDefault();
    setPwdSaving(true);
    setPwdMsg(null);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: currPwd, newPassword: newPwd }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setPwdMsg({ type: 'ok', text: json.message || 'Password updated!' });
        setCurrPwd('');
        setNewPwd('');
        setTimeout(() => { setPwdOpen(false); setPwdMsg(null); }, 1400);
      } else {
        setPwdMsg({ type: 'err', text: json.error || 'Could not update password.' });
      }
    } catch (err) {
      setPwdMsg({ type: 'err', text: err.message });
    } finally {
      setPwdSaving(false);
    }
  };

  const initials = (currentUser?.name || 'A')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Toggle Menu"
        >
          <List size={18} weight="bold" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate leading-tight">
              {activeRoute?.title || 'Dashboard Overview'}
            </h1>
            <span
              className={`hidden sm:inline-flex px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border ${
                scope === 'backend'
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-orange-50 text-orange-700 border-orange-200'
              }`}
            >
              {scope}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate hidden sm:block">
            {activeRoute?.subtitle || ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium transition-colors"
        >
          <FluentIcon name={FLUENT_ICONS.globe} size={16} />
          <span>Live Site</span>
          <ArrowSquareOut size={13} className="text-slate-400" />
        </a>

        {canCreateCourse && scope === 'frontend' && (
          <Link
            href="/admin/courses?add=1"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f95738] hover:bg-[#e04829] text-white text-xs font-semibold shadow-sm shadow-orange-500/20 transition-all active:scale-[0.98]"
          >
            <Plus size={14} weight="bold" />
            <span>New Course</span>
          </Link>
        )}

        <div className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-slate-200">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0a1128] to-[#1e3a8a] text-white font-bold text-xs flex items-center justify-center shadow-sm">
            {initials}
          </div>
          <div className="hidden md:block leading-tight">
            <div
              className="text-xs font-bold text-slate-900 whitespace-nowrap"
              title={`${currentUser?.name || 'User'} (${roleMeta.label || roleMeta.shortLabel})`}
            >
              {currentUser?.name || 'User'}{' '}
              <span className="font-semibold text-slate-500">
                ({roleMeta.label || roleMeta.shortLabel})
              </span>
            </div>
            <span className={`inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.5 rounded-md border text-[10px] font-semibold ${roleMeta.badgeClass}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${roleMeta.dotClass}`} />
              {roleMeta.shortLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => { setPwdMsg(null); setPwdOpen(true); }}
            className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-[#f95738] hover:border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer"
            title="Change My Password"
            aria-label="Change My Password"
          >
            <Key size={16} weight="bold" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <SignOut size={16} weight="bold" />
          </button>
        </div>
      </div>

      {pwdOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={(e) => { if (e.target === e.currentTarget) setPwdOpen(false); }}>
          <form onSubmit={handlePwdSubmit} className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-sm overflow-hidden">
            <div className="px-5 py-4 bg-[#0a1128] text-white flex items-center justify-between">
              <div className="text-sm font-extrabold">Change My Password</div>
              <button type="button" onClick={() => setPwdOpen(false)} className="text-slate-300 hover:text-white cursor-pointer"><X size={16} weight="bold" /></button>
            </div>
            <div className="p-5 space-y-3.5">
              {pwdMsg && (
                <div className={`p-2.5 rounded-xl text-xs font-semibold border ${pwdMsg.type === 'ok' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                  {pwdMsg.text}
                </div>
              )}
              <div>
                <label className="admin-label">Current Password *</label>
                <input type="password" required value={currPwd} onChange={(e) => setCurrPwd(e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">New Password (min 6 chars) *</label>
                <input type="password" required minLength={6} value={newPwd} onChange={(e) => setNewPwd(e.target.value)} className="admin-input" />
              </div>
              <button type="submit" disabled={pwdSaving} className="admin-btn-primary w-full py-2.5 text-xs">
                {pwdSaving ? <CircleNotch size={14} className="animate-spin" /> : <Key size={14} weight="bold" />}
                <span>{pwdSaving ? 'Updating...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        </div>,
        document.body
      )}
    </header>
  );
}
