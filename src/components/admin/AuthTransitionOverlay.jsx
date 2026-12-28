'use client';
import React from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, SignOut } from './AdminIcons';

export default function AuthTransitionOverlay({
  open,
  type = 'login',
  name = 'User',
  roleLabel = '',
}) {
  if (!open || typeof document === 'undefined') return null;

  const isLogin = type === 'login';
  const displayName = name || 'User';
  const displayRole = roleLabel ? `(${roleLabel})` : '';

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-6 text-white overflow-hidden wl-auth-overlay"
      style={{
        background: isLogin
          ? 'radial-gradient(circle at 20% 20%, rgba(249,87,56,0.22), transparent 42%), radial-gradient(circle at 80% 80%, rgba(18,130,162,0.22), transparent 42%), linear-gradient(145deg, #040814 0%, #0a1128 55%, #0f1f44 100%)'
          : 'radial-gradient(circle at 20% 25%, rgba(99,102,241,0.22), transparent 42%), radial-gradient(circle at 80% 75%, rgba(244,63,94,0.16), transparent 42%), linear-gradient(145deg, #040814 0%, #0a1128 55%, #12172f 100%)',
      }}
      role="status"
      aria-live="polite"
    >
      {/* Floating ambient glows */}
      <div
        className={`pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-30 wl-auth-float ${
          isLogin ? 'bg-orange-500' : 'bg-indigo-500'
        }`}
      />
      <div
        className={`pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-25 wl-auth-float-delayed ${
          isLogin ? 'bg-cyan-400' : 'bg-rose-400'
        }`}
      />

      {/* Centered Card */}
      <div className="relative z-10 max-w-md w-full text-center space-y-6 wl-auth-card">
        {/* Animated Logo + Rings */}
        <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
          <span
            className={`absolute inset-0 rounded-full border-2 wl-auth-ring ${
              isLogin ? 'border-orange-400/50' : 'border-indigo-400/50'
            }`}
          />
          <span
            className={`absolute inset-2 rounded-full border border-dashed wl-auth-spin ${
              isLogin ? 'border-emerald-300/60' : 'border-rose-300/60'
            }`}
          />
          <img
            src="/images/We_learn_symbol.png"
            alt="WeLearn Academy"
            className="w-20 h-20 rounded-full object-contain bg-white p-1 shadow-2xl relative z-10 wl-auth-pop"
          />
          <span
            className={`absolute -bottom-1 -right-1 z-20 w-9 h-9 rounded-full flex items-center justify-center shadow-lg border-2 border-[#0a1128] wl-auth-badge ${
              isLogin ? 'bg-emerald-500 text-white' : 'bg-indigo-500 text-white'
            }`}
          >
            {isLogin ? (
              <CheckCircle size={20} weight="fill" />
            ) : (
              <SignOut size={18} weight="bold" />
            )}
          </span>
        </div>

        {/* Heading & Name + Role */}
        <div className="space-y-2.5">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest border ${
              isLogin
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                : 'bg-indigo-500/15 text-indigo-200 border-indigo-400/30'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full animate-pulse ${
                isLogin ? 'bg-emerald-400' : 'bg-indigo-300'
              }`}
            />
            <span>{isLogin ? 'Sign In Successful' : 'Signing Out'}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {isLogin ? `Welcome, ${displayName}!` : `Goodbye, ${displayName}!`}
          </h2>

          {displayRole && (
            <div className="text-xs sm:text-sm font-semibold text-slate-300">
              {displayName}{' '}
              <span className={isLogin ? 'text-orange-300' : 'text-indigo-300'}>
                {displayRole}
              </span>
            </div>
          )}

          <p className="text-xs sm:text-sm text-slate-400 max-w-xs mx-auto leading-relaxed pt-1">
            {isLogin
              ? 'Loading your workspace and permissions...'
              : 'You have been safely signed out. See you again soon!'}
          </p>
        </div>

        {/* Animated Progress Bar */}
        <div className="max-w-[240px] mx-auto space-y-2">
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full wl-auth-progress ${
                isLogin
                  ? 'bg-gradient-to-r from-[#f95738] via-amber-400 to-emerald-400'
                  : 'bg-gradient-to-r from-indigo-400 via-sky-400 to-rose-400'
              }`}
            />
          </div>
          <div className="text-[10px] font-medium uppercase tracking-widest text-slate-500">
            {isLogin ? 'Entering WeLearn Portal' : 'Returning to Sign In'}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
