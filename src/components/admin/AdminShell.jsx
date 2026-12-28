'use client';
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import AdminNavbar from './AdminNavbar';
import AdminSidebar from './AdminSidebar';
import AdminWorkspaceTabs from './AdminWorkspaceTabs';
import AuthTransitionOverlay from './AuthTransitionOverlay';
import { CircleNotch, FluentIcon, FLUENT_ICONS } from './AdminIcons';
import { getRouteByPath } from '@/lib/adminRoutes';
import { hasPermission, getRoleMeta } from '@/lib/rbac';

const AdminContext = createContext(null);

export function useAdmin() {
  return useContext(AdminContext);
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';

  const [currentUser, setCurrentUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [authChecking, setAuthChecking] = useState(!isLoginPage);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutAnim, setLogoutAnim] = useState(null);

  const activeRoute = getRouteByPath(pathname);

  useEffect(() => {
    if (isLoginPage) {
      setAuthChecking(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
          if (!cancelled) router.push('/admin/login');
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          if (data.authenticated) setCurrentUser(data.user);
          else router.push('/admin/login');
        }
      } catch {
        if (!cancelled) router.push('/admin/login');
      } finally {
        if (!cancelled) setAuthChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isLoginPage, router]);

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats');
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const data = await res.json();
      if (data.success) setStats(data.data);
    } catch (err) {
      console.error('Stats fetch error:', err);
    }
  }, [router]);

  useEffect(() => {
    if (!isLoginPage && currentUser) {
      refreshStats();
    }
  }, [isLoginPage, currentUser, refreshStats]);

  const handleLogout = async () => {
    const roleLabel = currentUser?.roleMeta?.label || getRoleMeta(currentUser?.role).label;
    setLogoutAnim({ name: currentUser?.name || 'User', roleLabel });
    try {
      await Promise.all([
        fetch('/api/auth/logout', { method: 'POST' }),
        new Promise((resolve) => setTimeout(resolve, 1850)),
      ]);
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  if (isLoginPage) {
    return children;
  }

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#f4f6fb] flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-[#0a1128] flex items-center justify-center shadow-lg">
          <CircleNotch size={22} className="text-[#f95738] animate-spin" />
        </div>
        <p className="text-xs font-semibold text-slate-500">Verifying session & permissions...</p>
      </div>
    );
  }

  if (!currentUser) return null;

  const allowed = hasPermission(currentUser.role, activeRoute.permission);

  return (
    <AdminContext.Provider value={{ currentUser, stats, refreshStats }}>
      <div className="min-h-screen bg-[#f4f6fb] flex">
        <AdminSidebar
          activeRoute={activeRoute}
          stats={stats}
          currentUser={currentUser}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <AdminNavbar
            activeRoute={activeRoute}
            onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
            currentUser={currentUser}
            onLogout={handleLogout}
          />

          <AdminWorkspaceTabs activeRoute={activeRoute} currentUser={currentUser} />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
            {allowed ? (
              children
            ) : (
              <div className="admin-card p-10 text-center max-w-md mx-auto mt-10 space-y-3">
                <FluentIcon name={FLUENT_ICONS.lock} size={44} />
                <h2 className="text-base font-bold text-slate-900">Access Restricted</h2>
                <p className="text-xs text-slate-500">
                  Your role (<strong>{currentUser.roleMeta?.label}</strong>) does not have permission to view{' '}
                  <strong>{activeRoute.title}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/admin')}
                  className="admin-btn-dark mt-2"
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      <AuthTransitionOverlay
        open={Boolean(logoutAnim)}
        type="logout"
        name={logoutAnim?.name}
        roleLabel={logoutAnim?.roleLabel}
      />
    </AdminContext.Provider>
  );
}
