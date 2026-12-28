'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AuthTransitionOverlay from '@/components/admin/AuthTransitionOverlay';
import {
  FluentIcon,
  FLUENT_ICONS,
  User,
  LockKey,
  Eye,
  EyeSlash,
  ArrowLeft,
  CircleNotch,
  WarningCircle,
} from '@/components/admin/AdminIcons';

const DEFAULT_CFG = {
  showLeftPanel: true,
  showLogo: true,
  logoUrl: '/images/We_learn_symbol.png',
  logoSize: 48,
  brandName: 'WeLearn Academy',
  brandSubtitle: 'Management Portal',
  showHeadline: true,
  headlinePrefix: 'Manage courses, cohorts & admissions with',
  headlineHighlight: 'ease.',
  showLeftSubtext: false,
  leftSubtext: '',
  showLeftFooter: true,
  leftFooterLeft: '© 2026 WeLearn Academy',
  leftFooterRight: 'ISO 9001:2015 • EMAX/EK91131',
  leftBgColor: '#0a1128',
  rightBgColor: '#f4f6fb',
  accentColor: '#f95738',
  buttonColor: '#f95738',
  buttonTextColor: '#ffffff',
  showBadge: true,
  badgeText: 'Authorized Staff Sign In',
  cardTitle: 'Welcome back',
  cardSubtitle: 'Enter your assigned username or email and password to continue.',
  usernameLabel: 'Username or Email',
  usernamePlaceholder: 'you@welearn.com',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter your password',
  submitLabel: 'Sign In to Dashboard',
  showHelpNote: true,
  helpNote: 'Need an account or password reset? Contact your Super Administrator.',
  showBackLink: true,
  backLinkText: 'Back to WeLearn Public Website',
  backLinkUrl: '/',
};

export default function AdminLoginPage() {
  const router = useRouter();
  const [cfg, setCfg] = useState(DEFAULT_CFG);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loginAnim, setLoginAnim] = useState(null);

  useEffect(() => {
    fetch('/api/login-page', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) setCfg((p) => ({ ...p, ...json.data }));
      })
      .catch(() => {});
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (data.success) {
        const roleLabel = data.user?.roleMeta?.label || data.user?.role || '';
        setLoginAnim({ name: data.user?.name || username, roleLabel });
        await new Promise((resolve) => setTimeout(resolve, 1850));
        router.push('/admin');
        router.refresh();
      } else {
        setErrorMsg(data.error || 'Invalid username or password.');
        setLoading(false);
      }
    } catch (err) {
      setErrorMsg('Failed to reach authentication server: ' + err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: cfg.rightBgColor }}>
      <AuthTransitionOverlay
        open={Boolean(loginAnim)}
        type="login"
        name={loginAnim?.name}
        roleLabel={loginAnim?.roleLabel}
      />
      {/* Left Brand Panel */}
      {cfg.showLeftPanel && (
        <div
          className="hidden lg:flex lg:w-[46%] relative overflow-hidden text-white p-12 flex-col justify-between"
          style={{ backgroundColor: cfg.leftBgColor }}
        >
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-25" style={{ backgroundColor: cfg.accentColor }} />
          <div className="absolute -bottom-32 -right-20 w-[28rem] h-[28rem] rounded-full bg-[#1282a2]/20 blur-3xl pointer-events-none" />

          <a href="/" className="relative z-10 inline-flex items-center gap-3 group w-fit" title="Go to Home Page">
            {cfg.showLogo && (
              <img
                src={cfg.logoUrl}
                alt={cfg.brandName}
                style={{ width: cfg.logoSize, height: cfg.logoSize }}
                className="rounded-full object-contain bg-white p-0.5 shadow-lg group-hover:scale-105 transition-transform"
              />
            )}
            <div>
              <div className="text-lg font-extrabold tracking-tight text-white">{cfg.brandName}</div>
              <div className="text-[11px] uppercase tracking-widest text-slate-400">{cfg.brandSubtitle}</div>
            </div>
          </a>

          <div className="relative z-10 space-y-3 max-w-md">
            {cfg.showHeadline && (
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
                {cfg.headlinePrefix}{' '}
                <span style={{ color: cfg.accentColor }}>{cfg.headlineHighlight}</span>
              </h1>
            )}
            {cfg.showLeftSubtext && cfg.leftSubtext && (
              <p className="text-sm text-slate-300 leading-relaxed">{cfg.leftSubtext}</p>
            )}
          </div>

          {cfg.showLeftFooter ? (
            <div className="relative z-10 text-[11px] text-slate-400 flex items-center justify-between gap-4">
              <span>{cfg.leftFooterLeft}</span>
              <span>{cfg.leftFooterRight}</span>
            </div>
          ) : (
            <div />
          )}
        </div>
      )}

      {/* Right Login Form Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Brand */}
          <a href="/" className={`${cfg.showLeftPanel ? 'lg:hidden' : ''} flex items-center justify-center gap-2.5 mb-2 group`} title="Go to Home Page">
            {cfg.showLogo && (
              <img
                src={cfg.logoUrl}
                alt={cfg.brandName}
                className="w-10 h-10 rounded-full object-contain bg-white p-0.5 shadow group-hover:scale-105 transition-transform"
              />
            )}
            <div>
              <div className="text-base font-extrabold text-slate-900">{cfg.brandName}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider">{cfg.brandSubtitle}</div>
            </div>
          </a>

          <div className="admin-card p-7 sm:p-9 space-y-6">
            <div className="space-y-1">
              {cfg.showBadge && (
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200/70 text-[11px] font-semibold text-orange-700 mb-2">
                  <FluentIcon name={FLUENT_ICONS.lock} size={14} />
                  <span>{cfg.badgeText}</span>
                </div>
              )}
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">{cfg.cardTitle}</h2>
              <p className="text-xs text-slate-500">{cfg.cardSubtitle}</p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2.5">
                <WarningCircle size={18} weight="fill" className="text-rose-500 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="admin-label">{cfg.usernameLabel}</label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="admin-input pl-10"
                    placeholder={cfg.usernamePlaceholder}
                    autoComplete="username"
                    required
                  />
                  <User size={16} className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="admin-label">{cfg.passwordLabel}</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="admin-input pl-10 pr-10"
                    placeholder={cfg.passwordPlaceholder}
                    autoComplete="current-password"
                    required
                  />
                  <LockKey size={16} className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeSlash size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl text-sm font-bold shadow-md hover:opacity-95 transition flex items-center justify-center gap-2 cursor-pointer mt-2"
                style={{ backgroundColor: cfg.buttonColor, color: cfg.buttonTextColor }}
              >
                {loading ? (
                  <>
                    <CircleNotch size={16} className="animate-spin" />
                    <span>Verifying credentials...</span>
                  </>
                ) : (
                  <span>{cfg.submitLabel}</span>
                )}
              </button>
            </form>

            {cfg.showHelpNote && cfg.helpNote && (
              <p className="text-[11px] text-slate-400 text-center leading-relaxed pt-2 border-t border-slate-100">
                {cfg.helpNote}
              </p>
            )}
          </div>

          {cfg.showBackLink && (
            <div className="text-center">
              <a
                href={cfg.backLinkUrl || '/'}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#f95738] transition-colors"
              >
                <ArrowLeft size={14} weight="bold" />
                <span>{cfg.backLinkText}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
