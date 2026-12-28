'use client';
import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { FluentIcon } from './AdminIcons';
import { ADMIN_ROUTES } from '@/lib/adminRoutes';
import { hasPermission, PERMISSIONS } from '@/lib/rbac';

/**
 * Sticky horizontal content-page tab strip showing every page in the current
 * workspace with unmistakable active highlighting and auto-scroll-into-view.
 */
export default function AdminWorkspaceTabs({ activeRoute, currentUser }) {
  const role = currentUser?.role;
  const activeTabRef = useRef(null);
  const workspace = activeRoute?.workspace || 'frontend';

  const tabs = ADMIN_ROUTES.filter(
    (r) => r.workspace === workspace && hasPermission(role, r.permission)
  );

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: 'smooth',
    });
  }, [activeRoute?.id]);

  if (tabs.length <= 1) return null;

  return (
    <div className="bg-white border-b border-slate-200/90 sticky top-16 z-20 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div
        className="max-w-[1440px] mx-auto px-4 lg:px-8 flex items-center gap-1.5 overflow-x-auto py-2"
        role="tablist"
        aria-label={`${workspace} content pages`}
      >
        {tabs.map((tab) => {
          const isActive = activeRoute?.id === tab.id;
          const label =
            tab.id === 'activity' && !hasPermission(role, PERMISSIONS.AUDIT_VIEW_ALL)
              ? 'My Activity'
              : tab.label;

          const activeStyle =
            workspace === 'backend'
              ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25 border-indigo-600'
              : 'bg-[#f95738] text-white shadow-sm shadow-orange-500/25 border-[#f95738]';

          return (
            <Link
              key={tab.id}
              ref={isActive ? activeTabRef : null}
              href={tab.href}
              role="tab"
              aria-selected={isActive}
              aria-current={isActive ? 'page' : undefined}
              className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? activeStyle
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-300'
              }`}
            >
              <FluentIcon name={tab.icon} size={15} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
