'use client';
import React, { useState, useEffect, useRef } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  Plus,
  Trash,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  CloudArrowUp,
  ArrowSquareOut,
  X,
} from './AdminIcons';

const TABS = [
  { id: 'alignment', label: 'Alignment & Layout', icon: FLUENT_ICONS.layout },
  { id: 'topbar', label: 'Top Bar', icon: FLUENT_ICONS.announcement },
  { id: 'navbar', label: 'Navbar & Logo', icon: FLUENT_ICONS.branding },
  { id: 'menus', label: 'Menu Links', icon: FLUENT_ICONS.globe },
  { id: 'footer_cols', label: 'Footer & Columns', icon: FLUENT_ICONS.content },
  { id: 'footer_contact', label: 'Footer Contact & Social', icon: FLUENT_ICONS.contact },
  { id: 'footer_bottom', label: 'Buttons, Legal & Colors', icon: FLUENT_ICONS.theme },
];

const HEADER_PRESETS = [
  {
    id: 'classic',
    label: 'Classic Center',
    desc: 'Logo Left · Menu Center · Button Right',
    layout: { preset: 'classic', elementOrder: 'logo_menu_cta', logoAlign: 'left', menuAlign: 'center', menuTextAlign: 'center', ctaAlign: 'right', verticalAlign: 'center', menuOffsetX: 0, logoOffsetX: 0, ctaOffsetX: 0 },
  },
  {
    id: 'right_menu',
    label: 'Menu Right',
    desc: 'Logo Left · Menu Right · Button Right',
    layout: { preset: 'right_menu', elementOrder: 'logo_menu_cta', logoAlign: 'left', menuAlign: 'right', menuTextAlign: 'right', ctaAlign: 'right', verticalAlign: 'center', menuOffsetX: 0, logoOffsetX: 0, ctaOffsetX: 0 },
  },
  {
    id: 'left_all',
    label: 'Left Aligned',
    desc: 'Logo Left · Menu Left · Button Right',
    layout: { preset: 'left_all', elementOrder: 'logo_menu_cta', logoAlign: 'left', menuAlign: 'left', menuTextAlign: 'left', ctaAlign: 'right', verticalAlign: 'center', menuOffsetX: 0, logoOffsetX: 0, ctaOffsetX: 0 },
  },
  {
    id: 'split_right',
    label: 'Centered Logo',
    desc: 'Menu Left · Logo Center · Button Right',
    layout: { preset: 'split_right', elementOrder: 'menu_logo_cta', logoAlign: 'center', menuAlign: 'left', menuTextAlign: 'left', ctaAlign: 'right', verticalAlign: 'center', menuOffsetX: 0, logoOffsetX: 0, ctaOffsetX: 0 },
  },
  {
    id: 'centered_logo',
    label: 'Stacked Center',
    desc: 'Logo Top · Menu Centered Below',
    layout: { preset: 'centered_logo', elementOrder: 'logo_menu_cta', logoAlign: 'center', menuAlign: 'center', menuTextAlign: 'center', ctaAlign: 'right', verticalAlign: 'center', menuOffsetX: 0, logoOffsetX: 0, ctaOffsetX: 0 },
  },
];

const ORDER_OPTIONS = [
  { id: 'logo_menu_cta', label: 'Logo → Menu → Button' },
  { id: 'menu_logo_cta', label: 'Menu → Logo → Button' },
  { id: 'cta_logo_menu', label: 'Button → Logo → Menu' },
  { id: 'logo_cta_menu', label: 'Logo → Button → Menu' },
  { id: 'menu_cta_logo', label: 'Menu → Button → Logo' },
  { id: 'cta_menu_logo', label: 'Button → Menu → Logo' },
];

const SOCIAL_PLATFORMS = ['linkedin', 'instagram', 'youtube', 'facebook', 'twitter', 'whatsapp'];

export default function HeaderFooterManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState('');
  const [tab, setTab] = useState('alignment');
  const [previewMode, setPreviewMode] = useState('both');
  const [toast, setToast] = useState(null);
  const [cfg, setCfg] = useState(null);
  const headerLogoRef = useRef(null);
  const footerLogoRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/header-footer', { cache: 'no-store' });
        const json = await res.json();
        if (json.success && json.data) setCfg(json.data);
        else showToast(json.error || 'Could not load header/footer settings', 'error');
      } catch (err) {
        showToast('Failed to load settings: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const setHeader = (key, value) =>
    setCfg((prev) => ({ ...prev, header: { ...prev.header, [key]: value } }));

  const setTopBar = (key, value) =>
    setCfg((prev) => ({
      ...prev,
      header: { ...prev.header, topBar: { ...prev.header.topBar, [key]: value } },
    }));

  const setHeaderLayout = (patch) =>
    setCfg((prev) => ({
      ...prev,
      header: {
        ...prev.header,
        layout: { ...(prev.header.layout || {}), ...patch },
      },
    }));

  const setFooter = (key, value) =>
    setCfg((prev) => ({ ...prev, footer: { ...prev.footer, [key]: value } }));

  const setFooterContact = (key, value) =>
    setCfg((prev) => ({
      ...prev,
      footer: { ...prev.footer, contact: { ...prev.footer.contact, [key]: value } },
    }));

  const setFooterBtn = (key, value) =>
    setCfg((prev) => ({
      ...prev,
      footer: { ...prev.footer, buttons: { ...prev.footer.buttons, [key]: value } },
    }));

  const handleUploadLogo = async (target, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingTarget(target);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success && json.url) {
        if (target === 'header') setHeader('logoUrl', json.url);
        else setFooter('logoUrl', json.url);
        showToast(`${target === 'header' ? 'Header' : 'Footer'} logo uploaded! Click Save to publish.`);
      } else {
        showToast(json.error || 'Upload failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingTarget('');
      e.target.value = '';
    }
  };

  // Nav link helpers
  const updateNavLink = (idx, key, value) => {
    const next = [...(cfg.header.navLinks || [])];
    next[idx] = { ...next[idx], [key]: value };
    setHeader('navLinks', next);
  };
  const addNavLink = () => {
    setHeader('navLinks', [
      ...(cfg.header.navLinks || []),
      { id: `nav-${Date.now()}`, label: 'New Link', href: '/', homeHref: '/', spySection: '', openInNewTab: false, hasDropdown: false, dropdownItems: [] },
    ]);
  };
  const removeNavLink = (idx) => {
    setHeader('navLinks', (cfg.header.navLinks || []).filter((_, i) => i !== idx));
  };
  const moveNavLink = (idx, dir) => {
    const next = [...(cfg.header.navLinks || [])];
    const t = idx + dir;
    if (t < 0 || t >= next.length) return;
    [next[idx], next[t]] = [next[t], next[idx]];
    setHeader('navLinks', next);
  };
  const updateDropdownItem = (nIdx, dIdx, key, value) => {
    const next = [...(cfg.header.navLinks || [])];
    const dds = [...(next[nIdx].dropdownItems || [])];
    dds[dIdx] = { ...dds[dIdx], [key]: value };
    next[nIdx] = { ...next[nIdx], dropdownItems: dds };
    setHeader('navLinks', next);
  };
  const addDropdownItem = (nIdx) => {
    const next = [...(cfg.header.navLinks || [])];
    next[nIdx] = {
      ...next[nIdx],
      hasDropdown: true,
      dropdownItems: [...(next[nIdx].dropdownItems || []), { label: 'New Dropdown Link', subtitle: '', href: '/courses.html', highlight: false }],
    };
    setHeader('navLinks', next);
  };
  const removeDropdownItem = (nIdx, dIdx) => {
    const next = [...(cfg.header.navLinks || [])];
    next[nIdx] = {
      ...next[nIdx],
      dropdownItems: (next[nIdx].dropdownItems || []).filter((_, i) => i !== dIdx),
    };
    setHeader('navLinks', next);
  };

  // Footer column helpers
  const updateColumnTitle = (cIdx, value) => {
    const next = [...(cfg.footer.columns || [])];
    next[cIdx] = { ...next[cIdx], title: value };
    setFooter('columns', next);
  };
  const updateColLink = (cIdx, lIdx, key, value) => {
    const next = [...(cfg.footer.columns || [])];
    const links = [...(next[cIdx].links || [])];
    links[lIdx] = { ...links[lIdx], [key]: value };
    next[cIdx] = { ...next[cIdx], links };
    setFooter('columns', next);
  };
  const addColLink = (cIdx) => {
    const next = [...(cfg.footer.columns || [])];
    next[cIdx] = {
      ...next[cIdx],
      links: [...(next[cIdx].links || []), { label: 'New Link', href: '/courses.html', openInNewTab: false }],
    };
    setFooter('columns', next);
  };
  const removeColLink = (cIdx, lIdx) => {
    const next = [...(cfg.footer.columns || [])];
    next[cIdx] = { ...next[cIdx], links: (next[cIdx].links || []).filter((_, i) => i !== lIdx) };
    setFooter('columns', next);
  };

  // Social helpers
  const updateSocial = (idx, key, value) => {
    const next = [...(cfg.footer.socials || [])];
    next[idx] = { ...next[idx], [key]: value };
    setFooter('socials', next);
  };
  const addSocial = () => {
    setFooter('socials', [...(cfg.footer.socials || []), { platform: 'whatsapp', url: 'https://wa.me/918100492454', enabled: true }]);
  };
  const removeSocial = (idx) => {
    setFooter('socials', (cfg.footer.socials || []).filter((_, i) => i !== idx));
  };

  // Legal links helpers
  const updateLegal = (idx, key, value) => {
    const next = [...(cfg.footer.legalLinks || [])];
    next[idx] = { ...next[idx], [key]: value };
    setFooter('legalLinks', next);
  };
  const addLegal = () => {
    setFooter('legalLinks', [...(cfg.footer.legalLinks || []), { label: 'New Legal Link', href: '/contact.html', openInNewTab: false }]);
  };
  const removeLegal = (idx) => {
    setFooter('legalLinks', (cfg.footer.legalLinks || []).filter((_, i) => i !== idx));
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/header-footer', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cfg),
      });
      const json = await res.json();
      if (json.success) {
        if (json.data) setCfg(json.data);
        showToast(json.message || 'Header & Footer updated LIVE!');
      } else {
        showToast(json.error || 'Failed to save changes', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !cfg) {
    return (
      <div className="admin-card p-12 text-center text-slate-400 text-xs">
        <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
        Loading Header &amp; Footer Manager...
      </div>
    );
  }

  const h = cfg.header;
  const f = cfg.footer;
  const top = h.topBar || {};

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {toast && (
        <div
          className={`fixed top-20 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold ${
            toast.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {toast.type === 'error' ? <WarningCircle size={16} weight="fill" className="text-rose-500" /> : <CheckCircle size={16} weight="fill" className="text-emerald-500" />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} className="ml-1 opacity-60 hover:opacity-100"><X size={13} weight="bold" /></button>
        </div>
      )}

      {/* Top Action Bar & Mini Live Preview */}
      <div className="admin-card overflow-hidden">
        <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Global Header &amp; Footer Control</h2>
            <p className="text-xs text-slate-500">Every change applies live to Home, Courses, Course Details &amp; Contact pages.</p>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noopener noreferrer" className="admin-btn-secondary py-2 px-3 text-xs">
              <ArrowSquareOut size={14} />
              <span>Preview Live Site</span>
            </a>
            <button type="submit" disabled={saving} className="admin-btn-primary py-2 px-4 text-xs">
              {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
              <span>{saving ? 'Publishing...' : 'Save Header & Footer Live'}</span>
            </button>
          </div>
        </div>

        {/* Preview Mode Switcher */}
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
            <FluentIcon name={FLUENT_ICONS.eye} size={15} />
            <span>Live Preview</span>
          </div>
          <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 gap-0.5">
            {[
              { id: 'both', label: 'Both' },
              { id: 'header', label: 'Header' },
              { id: 'footer', label: 'Footer' },
            ].map((pm) => (
              <button
                key={pm.id}
                type="button"
                onClick={() => setPreviewMode(pm.id)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition cursor-pointer ${
                  previewMode === pm.id
                    ? 'bg-[#0a1128] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pm.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Header Mini Preview (reflects exact alignment, order, gaps, padding & offsets) */}
        {(previewMode === 'header' || previewMode === 'both') && (() => {
          const lay = h.layout || {};
          const topJustifyMap = { between: 'space-between', left: 'flex-start', center: 'center', right: 'flex-end', around: 'space-around' };
          const alignMap = { left: 'flex-start', center: 'center', right: 'flex-end' };
          const vMap = { start: 'flex-start', center: 'center', end: 'flex-end' };
          const parts = String(lay.elementOrder || 'logo_menu_cta').split('_');
          const ord = {
            logo: Math.max(1, parts.indexOf('logo') + 1),
            menu: Math.max(1, parts.indexOf('menu') + 1),
            cta: Math.max(1, parts.indexOf('cta') + 1),
          };
          const stacked = lay.preset === 'centered_logo';
          const msgOrd = top.order === 'whatsapp_first' ? 2 : 1;
          const waOrd = top.order === 'whatsapp_first' ? 1 : 2;
          const logoPreview = (
            <div className="flex shrink-0" style={{ order: ord.logo, justifyContent: alignMap[lay.logoAlign] || 'flex-start', transform: `translateX(${Math.round((lay.logoOffsetX || 0) * 0.6)}px)`, width: stacked ? '100%' : undefined }}>
              <img src={h.logoUrl || '/images/logo_white.png'} alt="Header Logo Preview" style={{ height: Math.min(34, h.logoHeight || 30) }} className="w-auto object-contain" />
            </div>
          );
          const menuPreview = (
            <div
              className={`flex items-center font-semibold text-slate-300 ${stacked ? 'w-full' : 'flex-1 min-w-0'}`}
              style={{
                order: ord.menu,
                justifyContent: alignMap[lay.menuAlign] || 'center',
                gap: `${Math.max(8, Math.round((lay.menuGap || 28) * 0.7))}px`,
                fontSize: `${Math.max(10, (lay.menuFontSize || 14) - 2)}px`,
                textAlign: lay.menuTextAlign || 'center',
                transform: `translateX(${Math.round((lay.menuOffsetX || 0) * 0.6)}px)`,
              }}
            >
              {(h.navLinks || []).map((l, i) => <span key={i} className="whitespace-nowrap">{l.label}{l.hasDropdown ? ' ▾' : ''}</span>)}
            </div>
          );
          const ctaPreview = h.showCta ? (
            <div className="flex shrink-0" style={{ order: ord.cta, justifyContent: alignMap[lay.ctaAlign] || 'flex-end', transform: `translateX(${Math.round((lay.ctaOffsetX || 0) * 0.6)}px)` }}>
              <span className="px-3 py-1.5 rounded-full bg-[#f95738] text-white text-[10px] font-bold whitespace-nowrap">{h.ctaLabel} →</span>
            </div>
          ) : null;

          return (
            <div className="overflow-x-auto border-b border-slate-200">
              {top.enabled && (
                <div
                  className="px-4 text-[10px] flex items-center flex-wrap min-w-[600px]"
                  style={{
                    backgroundColor: top.bgColor,
                    color: top.textColor,
                    justifyContent: topJustifyMap[top.alignment] || 'space-between',
                    gap: `${top.gap ?? 12}px`,
                    paddingTop: `${Math.max(4, Math.round((top.paddingY ?? 8) * 0.75))}px`,
                    paddingBottom: `${Math.max(4, Math.round((top.paddingY ?? 8) * 0.75))}px`,
                    textAlign: top.textAlign || 'left',
                  }}
                >
                  <div className="flex items-center gap-2 truncate" style={{ order: msgOrd, transform: `translateX(${Math.round((top.textOffsetX || 0) * 0.6)}px)` }}>
                    {top.badgePosition === 'after' ? (
                      <>
                        {top.showFullText !== false && <span className="truncate">{top.fullText}</span>}
                        {top.showBadge !== false && top.badgeText && <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold text-[9px] shrink-0">{top.badgeText}</span>}
                      </>
                    ) : (
                      <>
                        {top.showBadge !== false && top.badgeText && <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold text-[9px] shrink-0">{top.badgeText}</span>}
                        {top.showFullText !== false && <span className="truncate">{top.fullText}</span>}
                      </>
                    )}
                  </div>
                  {top.showWhatsApp && <span className="text-green-400 font-semibold shrink-0" style={{ order: waOrd, transform: `translateX(${Math.round((top.whatsappOffsetX || 0) * 0.6)}px)` }}>{top.whatsappLabel}</span>}
                </div>
              )}
              <div
                className={`px-4 flex ${stacked ? 'flex-col' : 'flex-row'} justify-between gap-3 min-w-[600px]`}
                style={{
                  backgroundColor: h.bgColor,
                  paddingTop: `${Math.max(6, Math.round((lay.paddingY ?? 12) * 0.85))}px`,
                  paddingBottom: `${Math.max(6, Math.round((lay.paddingY ?? 12) * 0.85))}px`,
                  alignItems: stacked ? 'stretch' : (vMap[lay.verticalAlign] || 'center'),
                }}
              >
                {stacked ? (
                  <>
                    <div className="flex items-center justify-between gap-3 w-full">{logoPreview}{ctaPreview}</div>
                    {menuPreview}
                  </>
                ) : (
                  <>
                    {logoPreview}
                    {menuPreview}
                    {ctaPreview}
                  </>
                )}
              </div>
            </div>
          );
        })()}

        {/* Live Footer Preview */}
        {(previewMode === 'footer' || previewMode === 'both') && (
          <div className="overflow-x-auto">
            {f.enabled === false ? (
              <div className="px-4 py-6 text-center text-xs font-semibold text-slate-400 bg-slate-900">
                Footer is currently hidden (toggle &ldquo;Footer Visible&rdquo; in Footer &amp; Columns tab to show it).
              </div>
            ) : (
              <div
                className="px-5 py-6 min-w-[680px]"
                style={{
                  background: `linear-gradient(180deg, ${f.bgColor || '#050b1a'} 0%, #02050e 100%)`,
                  color: f.textColor || '#cbd5e1',
                }}
              >
                <div className="grid grid-cols-12 gap-5 pb-5 border-b border-white/10">
                  {/* Brand */}
                  <div className="col-span-3 space-y-2.5">
                    <img src={f.logoUrl || '/images/logo_white.png'} alt={f.logoAlt || 'Footer Logo'} className="h-8 w-auto object-contain" />
                    {f.description && <p className="text-[10px] leading-relaxed opacity-85 line-clamp-3">{f.description}</p>}
                    {f.showAffiliation !== false && (f.affiliationCode || f.certificationText) && (
                      <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-[9px] text-amber-300 space-y-0.5">
                        {f.affiliationCode && <div><strong>{f.affiliationTitle}</strong> {f.affiliationCode}</div>}
                        {f.certificationText && <div>{f.certificationText}</div>}
                      </div>
                    )}
                  </div>

                  {/* Link Columns */}
                  {(f.columns || []).slice(0, 3).map((col, ci) => (
                    <div key={col.id || ci} className="col-span-2 space-y-1.5 text-[10px]">
                      <div className="text-[11px] font-bold text-white uppercase tracking-wider">{col.title}</div>
                      <ul className="space-y-1 opacity-85">
                        {(col.links || []).slice(0, 6).map((l, li) => (
                          <li key={li} className="truncate">{l.label}</li>
                        ))}
                        {(col.links || []).length > 6 && (
                          <li className="text-[9px] opacity-60">+{(col.links || []).length - 6} more</li>
                        )}
                      </ul>
                    </div>
                  ))}

                  {/* Contact, Socials & Buttons */}
                  <div className="col-span-3 space-y-2 text-[10px]">
                    <div className="text-[11px] font-bold text-white uppercase tracking-wider">{f.contact?.heading || 'Connect'}</div>
                    {(f.socials || []).filter((s) => s.enabled !== false).length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {(f.socials || []).filter((s) => s.enabled !== false).map((s, si) => (
                          <span key={si} className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[9px] capitalize text-slate-200">
                            {s.platform}
                          </span>
                        ))}
                      </div>
                    )}
                    {f.contact?.phone && <div className="font-bold text-white">📞 {f.contact.phone}</div>}
                    {f.contact?.email && <div className="truncate opacity-85">✉️ {f.contact.email}</div>}
                    {f.contact?.address && <div className="text-[9px] opacity-75 line-clamp-2">📍 {f.contact.address}</div>}
                    {f.contact?.showWhatsAppBtn !== false && f.contact?.whatsappBtnLabel && (
                      <div className="py-1.5 px-3 rounded-full bg-[#25d366] text-white text-[10px] font-bold text-center">
                        {f.contact.whatsappBtnLabel}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {f.buttons?.showSignIn !== false && f.buttons?.signInLabel && (
                        <span className="px-2.5 py-1 rounded-md bg-white/10 text-slate-200 text-[9px] font-semibold">
                          🔒 {f.buttons.signInLabel}
                        </span>
                      )}
                      {f.buttons?.showAdmission !== false && f.buttons?.admissionLabel && (
                        <span className="px-2.5 py-1 rounded-md text-white text-[9px] font-semibold" style={{ backgroundColor: f.accentColor || '#f95738' }}>
                          {f.buttons.admissionLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {f.showTagline !== false && f.taglineText && (
                  <div className="py-3 text-center text-[10px] font-bold text-amber-300">
                    ❤️ {f.taglineText}
                  </div>
                )}

                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[9px] text-slate-400">
                  <span>{f.copyrightText}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {(f.legalLinks || []).map((l, li) => (
                      <React.Fragment key={li}>
                        {li > 0 && <span>·</span>}
                        <span>{l.label}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 transition cursor-pointer ${
                active
                  ? 'bg-[#0a1128] text-white border-[#0a1128] shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <FluentIcon name={t.icon} size={16} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 0: ALIGNMENT & LAYOUT */}
      {tab === 'alignment' && (() => {
        const lay = h.layout || {};
        const AlignBtnGroup = ({ value, onChange, options }) => (
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 gap-1 border border-slate-200/80">
            {options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  value === opt.id ? 'bg-[#0a1128] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        );

        return (
          <div className="space-y-5">
            {/* Quick Presets */}
            <div className="admin-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">1. Quick Header Layout Presets</h3>
                <button
                  type="button"
                  onClick={() => setHeaderLayout({ logoOffsetX: 0, menuOffsetX: 0, ctaOffsetX: 0, menuGap: 28, menuFontSize: 14, paddingY: 12 })}
                  className="text-[11px] font-bold text-orange-600 hover:underline cursor-pointer"
                >
                  Reset Offsets &amp; Spacing
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {HEADER_PRESETS.map((p) => {
                  const active = (lay.preset || 'classic') === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setHeaderLayout(p.layout)}
                      className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                        active
                          ? 'bg-orange-50/80 border-[#f95738] ring-2 ring-[#f95738]/20 shadow-sm'
                          : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-slate-900">{p.label}</div>
                      <div className="text-[10px] text-slate-500 mt-1 leading-snug">{p.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Top Bar Alignment */}
            <div className="admin-card p-5 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900">2. Top Announcement Bar Alignment</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div>
                  <label className="admin-label">Horizontal Alignment</label>
                  <AlignBtnGroup
                    value={top.alignment || 'between'}
                    onChange={(v) => setTopBar('alignment', v)}
                    options={[
                      { id: 'between', label: 'Split' },
                      { id: 'left', label: 'Left' },
                      { id: 'center', label: 'Center' },
                      { id: 'right', label: 'Right' },
                      { id: 'around', label: 'Spread' },
                    ]}
                  />
                </div>
                <div>
                  <label className="admin-label">Message Text Align</label>
                  <AlignBtnGroup
                    value={top.textAlign || 'left'}
                    onChange={(v) => setTopBar('textAlign', v)}
                    options={[
                      { id: 'left', label: 'Left' },
                      { id: 'center', label: 'Center' },
                      { id: 'right', label: 'Right' },
                    ]}
                  />
                </div>
                <div>
                  <label className="admin-label">Item Order</label>
                  <AlignBtnGroup
                    value={top.order || 'message_first'}
                    onChange={(v) => setTopBar('order', v)}
                    options={[
                      { id: 'message_first', label: 'Text First' },
                      { id: 'whatsapp_first', label: 'WhatsApp First' },
                    ]}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                    <span>Gap Between Items</span>
                    <span className="font-mono text-[#f95738]">{top.gap ?? 12}px</span>
                  </div>
                  <input type="range" min="4" max="48" value={top.gap ?? 12} onChange={(e) => setTopBar('gap', Number(e.target.value))} className="w-full accent-[#f95738]" />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                    <span>Top Bar Height (Padding)</span>
                    <span className="font-mono text-[#f95738]">{top.paddingY ?? 8}px</span>
                  </div>
                  <input type="range" min="4" max="24" value={top.paddingY ?? 8} onChange={(e) => setTopBar('paddingY', Number(e.target.value))} className="w-full accent-[#f95738]" />
                </div>
              </div>
            </div>

            {/* Main Navbar Element Alignment & Order */}
            <div className="admin-card p-5 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900">3. Main Header Elements Alignment &amp; Order</h3>

              <div>
                <label className="admin-label">Arrange Order (Logo / Menu / CTA Button)</label>
                <select
                  value={lay.elementOrder || 'logo_menu_cta'}
                  onChange={(e) => setHeaderLayout({ elementOrder: e.target.value, preset: 'custom' })}
                  className="admin-input bg-white max-w-sm font-semibold"
                >
                  {ORDER_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="admin-label">Logo Position</label>
                  <AlignBtnGroup
                    value={lay.logoAlign || 'left'}
                    onChange={(v) => setHeaderLayout({ logoAlign: v, preset: lay.preset === 'centered_logo' ? 'centered_logo' : 'custom' })}
                    options={[{ id: 'left', label: 'Left' }, { id: 'center', label: 'Center' }, { id: 'right', label: 'Right' }]}
                  />
                </div>
                <div>
                  <label className="admin-label">Menu Links Position</label>
                  <AlignBtnGroup
                    value={lay.menuAlign || 'center'}
                    onChange={(v) => setHeaderLayout({ menuAlign: v, preset: lay.preset === 'centered_logo' ? 'centered_logo' : 'custom' })}
                    options={[{ id: 'left', label: 'Left' }, { id: 'center', label: 'Center' }, { id: 'right', label: 'Right' }]}
                  />
                </div>
                <div>
                  <label className="admin-label">CTA Button Position</label>
                  <AlignBtnGroup
                    value={lay.ctaAlign || 'right'}
                    onChange={(v) => setHeaderLayout({ ctaAlign: v, preset: 'custom' })}
                    options={[{ id: 'left', label: 'Left' }, { id: 'center', label: 'Center' }, { id: 'right', label: 'Right' }]}
                  />
                </div>
                <div>
                  <label className="admin-label">Vertical Alignment</label>
                  <AlignBtnGroup
                    value={lay.verticalAlign || 'center'}
                    onChange={(v) => setHeaderLayout({ verticalAlign: v })}
                    options={[{ id: 'start', label: 'Top' }, { id: 'center', label: 'Mid' }, { id: 'end', label: 'Bot' }]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                    <span>Spacing Between Menu Links</span>
                    <span className="font-mono text-[#f95738]">{lay.menuGap ?? 28}px</span>
                  </div>
                  <input type="range" min="8" max="56" value={lay.menuGap ?? 28} onChange={(e) => setHeaderLayout({ menuGap: Number(e.target.value) })} className="w-full accent-[#f95738]" />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                    <span>Menu Font Size</span>
                    <span className="font-mono text-[#f95738]">{lay.menuFontSize ?? 14}px</span>
                  </div>
                  <input type="range" min="12" max="18" value={lay.menuFontSize ?? 14} onChange={(e) => setHeaderLayout({ menuFontSize: Number(e.target.value) })} className="w-full accent-[#f95738]" />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                    <span>Header Height (Padding)</span>
                    <span className="font-mono text-[#f95738]">{lay.paddingY ?? 12}px</span>
                  </div>
                  <input type="range" min="4" max="32" value={lay.paddingY ?? 12} onChange={(e) => setHeaderLayout({ paddingY: Number(e.target.value) })} className="w-full accent-[#f95738]" />
                </div>
              </div>
            </div>

            {/* Fine Position Sliders ("Place Anywhere") */}
            <div className="admin-card p-5 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">4. Fine Horizontal Nudge (Place Anywhere)</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Slide any header item smoothly left or right (negative = left, positive = right, 0 = natural alignment).</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { key: 'logoOffsetX', label: 'Logo Shift Left / Right' },
                  { key: 'menuOffsetX', label: 'Menu Links Shift Left / Right' },
                  { key: 'ctaOffsetX', label: 'CTA Button Shift Left / Right' },
                ].map((s) => (
                  <div key={s.key} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-1.5">
                      <span>{s.label}</span>
                      <span className="font-mono text-[#f95738]">{lay[s.key] ?? 0}px</span>
                    </div>
                    <input
                      type="range"
                      min="-150"
                      max="150"
                      step="2"
                      value={lay[s.key] ?? 0}
                      onChange={(e) => setHeaderLayout({ [s.key]: Number(e.target.value) })}
                      className="w-full accent-[#f95738]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB 1: TOP BAR */}
      {tab === 'topbar' && (
        <div className="admin-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Top Announcement Strip</h3>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input type="checkbox" checked={Boolean(top.enabled)} onChange={(e) => setTopBar('enabled', e.target.checked)} className="w-4 h-4 accent-emerald-600" />
              <span>{top.enabled ? 'Visible' : 'Hidden'}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="admin-label mb-0">Badge Label</label>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={top.showBadge !== false} onChange={(e) => setTopBar('showBadge', e.target.checked)} className="accent-emerald-600" />
                  <span>{top.showBadge !== false ? 'Show' : 'Hide'}</span>
                </label>
              </div>
              <input type="text" value={top.badgeText || ''} onChange={(e) => setTopBar('badgeText', e.target.value)} className="admin-input" placeholder="⭐ Best Academy" />
              <select value={top.badgePosition || 'before'} onChange={(e) => setTopBar('badgePosition', e.target.value)} className="admin-input bg-white text-xs">
                <option value="before">Badge Before Text</option>
                <option value="after">Badge After Text</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="admin-label">Mobile Short Text</label>
              <input type="text" value={top.mobileText || ''} onChange={(e) => setTopBar('mobileText', e.target.value)} className="admin-input" placeholder="E-MAX Code: EK91131" />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-bold text-slate-600">Top Bar Shift (Text)</span>
                <span className="font-mono text-[10px] text-[#f95738]">{top.textOffsetX ?? 0}px</span>
              </div>
              <input type="range" min="-200" max="200" step="2" value={top.textOffsetX ?? 0} onChange={(e) => setTopBar('textOffsetX', Number(e.target.value))} className="w-full accent-[#f95738]" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="admin-label mb-0">Desktop Announcement Text</label>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={top.showFullText !== false} onChange={(e) => setTopBar('showFullText', e.target.checked)} className="accent-emerald-600" />
                <span>{top.showFullText !== false ? 'Show' : 'Hide'}</span>
              </label>
            </div>
            <input type="text" value={top.fullText || ''} onChange={(e) => setTopBar('fullText', e.target.value)} className="admin-input" />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input type="checkbox" checked={Boolean(top.showWhatsApp)} onChange={(e) => setTopBar('showWhatsApp', e.target.checked)} className="w-4 h-4 accent-emerald-600" />
              <span>Show WhatsApp Link in Top Bar</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="admin-label">WhatsApp Display Label</label>
                <input type="text" value={top.whatsappLabel || ''} onChange={(e) => setTopBar('whatsappLabel', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">WhatsApp Link URL</label>
                <input type="text" value={top.whatsappUrl || ''} onChange={(e) => setTopBar('whatsappUrl', e.target.value)} className="admin-input" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                <span>WhatsApp Shift Left / Right</span>
                <span className="font-mono text-[#f95738]">{top.whatsappOffsetX ?? 0}px</span>
              </div>
              <input type="range" min="-200" max="200" step="2" value={top.whatsappOffsetX ?? 0} onChange={(e) => setTopBar('whatsappOffsetX', Number(e.target.value))} className="w-full accent-[#f95738]" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <input type="color" value={top.bgColor || '#030712'} onChange={(e) => setTopBar('bgColor', e.target.value)} className="w-9 h-9 rounded cursor-pointer border-0 bg-transparent" />
              <div>
                <div className="text-xs font-bold text-slate-800">Top Bar Background</div>
                <div className="text-[10px] font-mono text-slate-500">{top.bgColor}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <input type="color" value={top.textColor || '#cbd5e1'} onChange={(e) => setTopBar('textColor', e.target.value)} className="w-9 h-9 rounded cursor-pointer border-0 bg-transparent" />
              <div>
                <div className="text-xs font-bold text-slate-800">Top Bar Text Color</div>
                <div className="text-[10px] font-mono text-slate-500">{top.textColor}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NAVBAR & LOGO */}
      {tab === 'navbar' && (
        <div className="admin-card p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900">Header Logo, Appearance &amp; CTA Button</h3>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="admin-label mb-0">Header Logo Image</label>
              <div>
                <input ref={headerLogoRef} type="file" accept="image/*" onChange={(e) => handleUploadLogo('header', e)} className="hidden" />
                <button type="button" onClick={() => headerLogoRef.current?.click()} disabled={uploadingTarget === 'header'} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a1128] text-white text-[11px] font-bold cursor-pointer">
                  {uploadingTarget === 'header' ? <CircleNotch size={13} className="animate-spin" /> : <CloudArrowUp size={14} weight="bold" />}
                  <span>{uploadingTarget === 'header' ? 'Uploading...' : 'Upload New Logo'}</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" value={h.logoUrl || ''} onChange={(e) => setHeader('logoUrl', e.target.value)} className="admin-input sm:col-span-2" placeholder="/images/logo_white.png" />
              <input type="text" value={h.logoLink || '/'} onChange={(e) => setHeader('logoLink', e.target.value)} className="admin-input" placeholder="Click URL (/)" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="admin-label">Logo Alt Text</label>
                <input type="text" value={h.logoAlt || ''} onChange={(e) => setHeader('logoAlt', e.target.value)} className="admin-input" />
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                  <span>Logo Height</span>
                  <span className="font-mono text-[#f95738]">{h.logoHeight}px</span>
                </div>
                <input type="range" min="24" max="72" value={h.logoHeight || 42} onChange={(e) => setHeader('logoHeight', Number(e.target.value))} className="w-full accent-[#f95738]" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <input type="color" value={h.bgColor || '#050a12'} onChange={(e) => setHeader('bgColor', e.target.value)} className="w-9 h-9 rounded cursor-pointer border-0 bg-transparent" />
              <div>
                <div className="text-xs font-bold text-slate-800">Navbar Background</div>
                <div className="text-[10px] font-mono text-slate-500">{h.bgColor}</div>
              </div>
            </div>
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer">
              <input type="checkbox" checked={Boolean(h.sticky)} onChange={(e) => setHeader('sticky', e.target.checked)} className="w-4 h-4 accent-[#f95738]" />
              <span>Keep Header Sticky While Scrolling</span>
            </label>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input type="checkbox" checked={Boolean(h.showCta)} onChange={(e) => setHeader('showCta', e.target.checked)} className="w-4 h-4 accent-[#f95738]" />
              <span>Show Header CTA Button</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="admin-label">Button Label</label>
                <input type="text" value={h.ctaLabel || ''} onChange={(e) => setHeader('ctaLabel', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Button Action</label>
                <select value={h.ctaAction || 'apply_modal'} onChange={(e) => setHeader('ctaAction', e.target.value)} className="admin-input bg-white">
                  <option value="apply_modal">Open Admission Popup</option>
                  <option value="demo_modal">Open Free Demo Popup</option>
                  <option value="link">Go to URL Link</option>
                </select>
              </div>
              <div>
                <label className="admin-label">{h.ctaAction === 'link' ? 'Destination URL' : 'Popup Course Name'}</label>
                <input
                  type="text"
                  value={h.ctaAction === 'link' ? (h.ctaUrl || '') : (h.ctaModalCourse || '')}
                  onChange={(e) => setHeader(h.ctaAction === 'link' ? 'ctaUrl' : 'ctaModalCourse', e.target.value)}
                  className="admin-input"
                />
              </div>
            </div>
            <div>
              <label className="admin-label">Mobile Menu WhatsApp Button Label</label>
              <input type="text" value={h.mobileWhatsAppLabel || ''} onChange={(e) => setHeader('mobileWhatsAppLabel', e.target.value)} className="admin-input max-w-xs" />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MENU LINKS */}
      {tab === 'menus' && (
        <div className="admin-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900">Navigation Menu Links ({(h.navLinks || []).length})</h3>
            <button type="button" onClick={addNavLink} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0a1128] text-white text-xs font-bold cursor-pointer">
              <Plus size={14} weight="bold" />
              <span>Add Menu Link</span>
            </button>
          </div>

          <div className="space-y-3">
            {(h.navLinks || []).map((item, idx) => (
              <div key={item.id || idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-700">#{idx + 1} · {item.label}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveNavLink(idx, -1)} disabled={idx === 0} className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold disabled:opacity-40 cursor-pointer">↑</button>
                    <button type="button" onClick={() => moveNavLink(idx, 1)} disabled={idx === h.navLinks.length - 1} className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold disabled:opacity-40 cursor-pointer">↓</button>
                    <button type="button" onClick={() => removeNavLink(idx)} className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 cursor-pointer"><Trash size={14} /></button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="admin-label">Label</label>
                    <input type="text" value={item.label || ''} onChange={(e) => updateNavLink(idx, 'label', e.target.value)} className="admin-input font-semibold" />
                  </div>
                  <div>
                    <label className="admin-label">URL (All Pages)</label>
                    <input type="text" value={item.href || ''} onChange={(e) => updateNavLink(idx, 'href', e.target.value)} className="admin-input" />
                  </div>
                  <div>
                    <label className="admin-label">Home Anchor (optional)</label>
                    <input type="text" value={item.homeHref || ''} onChange={(e) => updateNavLink(idx, 'homeHref', e.target.value)} className="admin-input" placeholder="#about" />
                  </div>
                  <div>
                    <label className="admin-label">Scroll Spy Section</label>
                    <input type="text" value={item.spySection || ''} onChange={(e) => updateNavLink(idx, 'spySection', e.target.value)} className="admin-input" placeholder="#about" />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={Boolean(item.openInNewTab)} onChange={(e) => updateNavLink(idx, 'openInNewTab', e.target.checked)} className="accent-[#f95738]" />
                    <span>Open in new tab</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={Boolean(item.hasDropdown)} onChange={(e) => updateNavLink(idx, 'hasDropdown', e.target.checked)} className="accent-[#f95738]" />
                    <span>Has Dropdown Menu</span>
                  </label>
                </div>

                {item.hasDropdown && (
                  <div className="mt-2 pl-3 border-l-2 border-[#f95738]/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Dropdown Items</span>
                      <button type="button" onClick={() => addDropdownItem(idx)} className="text-[11px] font-bold text-orange-600 hover:underline cursor-pointer">+ Add Item</button>
                    </div>
                    {(item.dropdownItems || []).map((dd, di) => (
                      <div key={di} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-xl border border-slate-200">
                        <input type="text" value={dd.label || ''} onChange={(e) => updateDropdownItem(idx, di, 'label', e.target.value)} className="admin-input sm:col-span-4 py-1.5 text-[11px]" placeholder="Label" />
                        <input type="text" value={dd.subtitle || ''} onChange={(e) => updateDropdownItem(idx, di, 'subtitle', e.target.value)} className="admin-input sm:col-span-3 py-1.5 text-[11px]" placeholder="Subtitle" />
                        <input type="text" value={dd.href || ''} onChange={(e) => updateDropdownItem(idx, di, 'href', e.target.value)} className="admin-input sm:col-span-3 py-1.5 text-[11px]" placeholder="/course.html?id=..." />
                        <label className="sm:col-span-1 flex items-center justify-center gap-1 text-[10px] font-bold cursor-pointer" title="Highlight row">
                          <input type="checkbox" checked={Boolean(dd.highlight)} onChange={(e) => updateDropdownItem(idx, di, 'highlight', e.target.checked)} className="accent-[#f95738]" />
                        </label>
                        <button type="button" onClick={() => removeDropdownItem(idx, di)} className="sm:col-span-1 p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 justify-self-center cursor-pointer"><Trash size={13} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: FOOTER BRAND & COLUMNS */}
      {tab === 'footer_cols' && (
        <div className="space-y-5">
          <div className="admin-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">Footer Brand Block</h3>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={Boolean(f.enabled)} onChange={(e) => setFooter('enabled', e.target.checked)} className="w-4 h-4 accent-emerald-600" />
                <span>{f.enabled ? 'Footer Visible' : 'Footer Hidden'}</span>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input ref={footerLogoRef} type="file" accept="image/*" onChange={(e) => handleUploadLogo('footer', e)} className="hidden" />
              <input type="text" value={f.logoUrl || ''} onChange={(e) => setFooter('logoUrl', e.target.value)} className="admin-input flex-1 min-w-[200px]" placeholder="/images/logo_white.png" />
              <button type="button" onClick={() => footerLogoRef.current?.click()} disabled={uploadingTarget === 'footer'} className="px-3 py-2 rounded-xl bg-[#0a1128] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                {uploadingTarget === 'footer' ? <CircleNotch size={13} className="animate-spin" /> : <CloudArrowUp size={14} weight="bold" />}
                <span>Upload Logo</span>
              </button>
            </div>
            <div>
              <label className="admin-label">About / Description</label>
              <textarea rows={2} value={f.description || ''} onChange={(e) => setFooter('description', e.target.value)} className="admin-input" />
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={Boolean(f.showAffiliation)} onChange={(e) => setFooter('showAffiliation', e.target.checked)} className="accent-[#f95738]" />
                <span>Show Affiliation / Certification Box</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input type="text" value={f.affiliationTitle || ''} onChange={(e) => setFooter('affiliationTitle', e.target.value)} className="admin-input" placeholder="Affiliated Branch Code:" />
                <input type="text" value={f.affiliationCode || ''} onChange={(e) => setFooter('affiliationCode', e.target.value)} className="admin-input" placeholder="EMAX/EK91131" />
                <input type="text" value={f.certificationText || ''} onChange={(e) => setFooter('certificationText', e.target.value)} className="admin-input" placeholder="ISO 9001:2015..." />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {(f.columns || []).map((col, cIdx) => (
              <div key={col.id || cIdx} className="admin-card p-4 space-y-3">
                <div>
                  <label className="admin-label">Column {cIdx + 1} Heading</label>
                  <input type="text" value={col.title || ''} onChange={(e) => updateColumnTitle(cIdx, e.target.value)} className="admin-input font-bold" />
                </div>
                <div className="space-y-2">
                  {(col.links || []).map((l, lIdx) => (
                    <div key={lIdx} className="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <input type="text" value={l.label || ''} onChange={(e) => updateColLink(cIdx, lIdx, 'label', e.target.value)} className="admin-input py-1.5 text-[11px] font-semibold" placeholder="Label" />
                        <button type="button" onClick={() => removeColLink(cIdx, lIdx)} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"><Trash size={13} /></button>
                      </div>
                      <input type="text" value={l.href || ''} onChange={(e) => updateColLink(cIdx, lIdx, 'href', e.target.value)} className="admin-input py-1.5 text-[11px]" placeholder="/courses.html" />
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => addColLink(cIdx)} className="w-full py-2 rounded-xl border border-dashed border-slate-300 text-xs font-bold text-slate-600 hover:border-[#f95738] hover:text-[#f95738] cursor-pointer">+ Add Link</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: FOOTER CONTACT & SOCIAL */}
      {tab === 'footer_contact' && (
        <div className="space-y-5">
          <div className="admin-card p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Footer Contact Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="admin-label">Section Heading</label>
                <input type="text" value={f.contact?.heading || ''} onChange={(e) => setFooterContact('heading', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Phone Number</label>
                <input type="text" value={f.contact?.phone || ''} onChange={(e) => setFooterContact('phone', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Email Address</label>
                <input type="email" value={f.contact?.email || ''} onChange={(e) => setFooterContact('email', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Campus Address</label>
                <input type="text" value={f.contact?.address || ''} onChange={(e) => setFooterContact('address', e.target.value)} className="admin-input" />
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={Boolean(f.contact?.showWhatsAppBtn)} onChange={(e) => setFooterContact('showWhatsAppBtn', e.target.checked)} className="accent-emerald-600" />
                <span>Show WhatsApp Button in Footer</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" value={f.contact?.whatsappBtnLabel || ''} onChange={(e) => setFooterContact('whatsappBtnLabel', e.target.value)} className="admin-input" placeholder="Chat on WhatsApp" />
                <input type="text" value={f.contact?.whatsappUrl || ''} onChange={(e) => setFooterContact('whatsappUrl', e.target.value)} className="admin-input" placeholder="https://wa.me/..." />
              </div>
            </div>
          </div>

          <div className="admin-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">Social Media Icons</h3>
              <button type="button" onClick={addSocial} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0a1128] text-white text-xs font-bold cursor-pointer"><Plus size={13} weight="bold" /> Add</button>
            </div>
            {(f.socials || []).map((s, idx) => (
              <div key={idx} className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <input type="checkbox" checked={s.enabled !== false} onChange={(e) => updateSocial(idx, 'enabled', e.target.checked)} className="w-4 h-4 accent-emerald-600" />
                <select value={s.platform} onChange={(e) => updateSocial(idx, 'platform', e.target.value)} className="admin-input w-36 bg-white capitalize">
                  {SOCIAL_PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                <input type="text" value={s.url || ''} onChange={(e) => updateSocial(idx, 'url', e.target.value)} className="admin-input flex-1 min-w-[180px]" placeholder="https://..." />
                <button type="button" onClick={() => removeSocial(idx)} className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"><Trash size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: BUTTONS, LEGAL & COLORS */}
      {tab === 'footer_bottom' && (
        <div className="space-y-5">
          <div className="admin-card p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Footer Action Buttons</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={Boolean(f.buttons?.showSignIn)} onChange={(e) => setFooterBtn('showSignIn', e.target.checked)} className="accent-[#f95738]" />
                  <span>Show &ldquo;Sign In&rdquo; Button</span>
                </label>
                <input type="text" value={f.buttons?.signInLabel || ''} onChange={(e) => setFooterBtn('signInLabel', e.target.value)} className="admin-input" placeholder="Sign In" />
                <select value={f.buttons?.signInAction || 'modal'} onChange={(e) => setFooterBtn('signInAction', e.target.value)} className="admin-input bg-white">
                  <option value="modal">Open Sign In Popup</option>
                  <option value="link">Open URL (/admin)</option>
                </select>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={Boolean(f.buttons?.showAdmission)} onChange={(e) => setFooterBtn('showAdmission', e.target.checked)} className="accent-[#f95738]" />
                  <span>Show &ldquo;Admission&rdquo; Button</span>
                </label>
                <input type="text" value={f.buttons?.admissionLabel || ''} onChange={(e) => setFooterBtn('admissionLabel', e.target.value)} className="admin-input" placeholder="Admission ➔" />
                <select value={f.buttons?.admissionAction || 'apply_modal'} onChange={(e) => setFooterBtn('admissionAction', e.target.value)} className="admin-input bg-white">
                  <option value="apply_modal">Open Admission Popup</option>
                  <option value="demo_modal">Open Free Demo Popup</option>
                  <option value="link">Go to URL</option>
                </select>
              </div>
            </div>
          </div>

          <div className="admin-card p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Tagline, Copyright &amp; Legal Links</h3>
            <div className="space-y-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={Boolean(f.showTagline)} onChange={(e) => setFooter('showTagline', e.target.checked)} className="accent-[#f95738]" />
                <span>Show Center Tagline Banner</span>
              </label>
              <input type="text" value={f.taglineText || ''} onChange={(e) => setFooter('taglineText', e.target.value)} className="admin-input" />
            </div>
            <div>
              <label className="admin-label">Copyright Line</label>
              <input type="text" value={f.copyrightText || ''} onChange={(e) => setFooter('copyrightText', e.target.value)} className="admin-input" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="admin-label mb-0">Legal Links</label>
                <button type="button" onClick={addLegal} className="text-xs font-bold text-orange-600 hover:underline cursor-pointer">+ Add Legal Link</button>
              </div>
              {(f.legalLinks || []).map((l, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <input type="text" value={l.label || ''} onChange={(e) => updateLegal(idx, 'label', e.target.value)} className="admin-input flex-1 min-w-[140px]" placeholder="Privacy Policy" />
                  <input type="text" value={l.href || ''} onChange={(e) => updateLegal(idx, 'href', e.target.value)} className="admin-input flex-1 min-w-[160px]" placeholder="/contact.html" />
                  <button type="button" onClick={() => removeLegal(idx)} className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"><Trash size={14} /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-card p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Footer Colors</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { key: 'bgColor', label: 'Background' },
                { key: 'textColor', label: 'Text Color' },
                { key: 'accentColor', label: 'Accent Color' },
              ].map((c) => (
                <div key={c.key} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <input type="color" value={f[c.key] || '#050b1a'} onChange={(e) => setFooter(c.key, e.target.value)} className="w-9 h-9 rounded cursor-pointer border-0 bg-transparent" />
                  <div>
                    <div className="text-xs font-bold text-slate-800">{c.label}</div>
                    <div className="text-[10px] font-mono text-slate-500">{f[c.key]}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <button type="submit" disabled={saving} className="admin-btn-primary w-full py-3.5 text-sm">
        {saving ? <CircleNotch size={16} className="animate-spin" /> : <FloppyDisk size={16} weight="bold" />}
        <span>{saving ? 'Saving Header & Footer...' : 'Save & Publish Header & Footer Live'}</span>
      </button>
    </form>
  );
}
