'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { FluentIcon, FLUENT_ICONS, X } from './AdminIcons';
import { ADMIN_ROUTES } from '@/lib/adminRoutes';
import { hasPermission, PERMISSIONS } from '@/lib/rbac';

export default function AdminSidebar({
  activeRoute,
  stats,
  currentUser,
  mobileOpen,
  onCloseMobile,
}) {
  const role = currentUser?.role;
  const [activeWorkspace, setActiveWorkspace] = useState(activeRoute?.workspace || 'frontend');
  const activeItemRef = useRef(null);

  useEffect(() => {
    if (activeRoute?.workspace) {
      setActiveWorkspace(activeRoute.workspace);
    }
  }, [activeRoute?.workspace]);

  // Keep active sidebar item visible when navigating
  useEffect(() => {
    activeItemRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeRoute?.id, activeWorkspace]);

  const frontendItems = ADMIN_ROUTES.filter(
    (r) => r.workspace === 'frontend' && hasPermission(role, r.permission)
  );
  const backendItems = ADMIN_ROUTES.filter(
    (r) => r.workspace === 'backend' && hasPermission(role, r.permission)
  );

  const visibleItems = activeWorkspace === 'backend' ? backendItems : frontendItems;

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#0a1128] text-slate-300 select-none">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <a href="/" onClick={onCloseMobile} className="flex items-center gap-2.5 text-left group" title="Go to Website">
          <img
            src="/images/We_learn_symbol.png"
            alt="WeLearn Academy"
            className="w-9 h-9 rounded-full object-contain bg-white p-0.5 shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform shrink-0"
          />
          <span className="text-base font-extrabold text-white tracking-tight">WeLearn</span>
        </a>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          aria-label="Close Menu"
        >
          <X size={18} weight="bold" />
        </button>
      </div>

      {/* Separated Frontend / Backend Switcher */}
      <div className="px-3 pt-4 pb-2 shrink-0">
        <div className="p-1 rounded-xl bg-white/5 border border-white/10 grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setActiveWorkspace('frontend')}
            className={`py-2 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeWorkspace === 'frontend'
                ? 'bg-[#f95738] text-white shadow-sm ring-1 ring-orange-300/40'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <FluentIcon name={FLUENT_ICONS.globe} size={14} />
            <span>Frontend</span>
          </button>

          {backendItems.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveWorkspace('backend')}
              className={`py-2 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeWorkspace === 'backend'
                  ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-300/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <FluentIcon name={FLUENT_ICONS.database} size={14} />
              <span>Backend</span>
            </button>
          )}
        </div>
      </div>

      {/* Dedicated Page Links with Clear Active Highlight */}
      <nav className="p-3 space-y-1 flex-1 overflow-y-auto" aria-label="Admin Navigation">
        <div className="px-3 pb-1.5 text-[10px] font-bold tracking-widest text-slate-500 uppercase flex items-center justify-between">
          <span>{activeWorkspace === 'backend' ? 'Backend Pages' : 'Frontend Pages'}</span>
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              activeWorkspace === 'backend' ? 'bg-indigo-400' : 'bg-[#f95738]'
            }`}
          />
        </div>

        {visibleItems.map((item) => {
          const isActive = activeRoute?.id === item.id;
          const badge = item.badgeKey ? stats?.[item.badgeKey] : null;
          const label =
            item.id === 'activity' && !hasPermission(role, PERMISSIONS.AUDIT_VIEW_ALL)
              ? 'My Activity'
              : item.label;
          const activeClasses =
            activeWorkspace === 'backend'
              ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold shadow-md shadow-indigo-600/30 ring-1 ring-indigo-300/40'
              : 'bg-gradient-to-r from-[#f95738] to-[#e84e16] text-white font-bold shadow-md shadow-orange-500/30 ring-1 ring-orange-300/40';

          return (
            <Link
              key={item.id}
              ref={isActive ? activeItemRef : null}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              onClick={onCloseMobile}
              className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? activeClasses
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {isActive && (
                <span className="absolute -left-3 top-2 bottom-2 w-1 rounded-r-full bg-white shadow" />
              )}

              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`flex items-center justify-center w-7 h-7 rounded-lg transition-transform group-hover:scale-110 ${
                    isActive ? 'bg-white/25' : 'bg-white/5'
                  }`}
                >
                  <FluentIcon name={item.icon} size={18} />
                </span>
                <span className="truncate">{label}</span>
              </span>

              {badge !== null && badge !== undefined && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    isActive ? 'bg-white text-slate-900' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 border-r border-slate-800/40 z-20">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 max-w-[82vw] h-full shadow-2xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
