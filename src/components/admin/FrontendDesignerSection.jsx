'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  ArrowsClockwise,
  CloudArrowUp,
  Eye,
  Trash,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  X,
  MagnifyingGlass,
  ArrowSquareOut,
} from './AdminIcons';

import SectionEditorPanel from './SectionEditorPanel';

const PRESETS = [
  {
    name: 'WeLearn Classic',
    colors: {
      primaryNavy: '#001f54',
      darkNavy: '#0a1128',
      deepBlue: '#034078',
      electricAzure: '#1282a2',
      vibrantOrange: '#f95738',
      orangeHover: '#e04829',
      goldAccent: '#fca311',
      goldLight: '#ffb703',
    },
  },
  {
    name: 'Midnight Indigo',
    colors: {
      primaryNavy: '#1e1b4b',
      darkNavy: '#0f172a',
      deepBlue: '#312e81',
      electricAzure: '#6366f1',
      vibrantOrange: '#8b5cf6',
      orangeHover: '#7c3aed',
      goldAccent: '#38bdf8',
      goldLight: '#7dd3fc',
    },
  },
  {
    name: 'Emerald Tech',
    colors: {
      primaryNavy: '#064e3b',
      darkNavy: '#022c22',
      deepBlue: '#065f46',
      electricAzure: '#0d9488',
      vibrantOrange: '#10b981',
      orangeHover: '#059669',
      goldAccent: '#f59e0b',
      goldLight: '#fbbf24',
    },
  },
  {
    name: 'Royal Crimson',
    colors: {
      primaryNavy: '#450a0a',
      darkNavy: '#1c0b0e',
      deepBlue: '#7f1d1d',
      electricAzure: '#be123c',
      vibrantOrange: '#e11d48',
      orangeHover: '#be123c',
      goldAccent: '#f59e0b',
      goldLight: '#fbbf24',
    },
  },
  {
    name: 'Ocean Pro',
    colors: {
      primaryNavy: '#0c4a6e',
      darkNavy: '#082f49',
      deepBlue: '#075985',
      electricAzure: '#0284c7',
      vibrantOrange: '#0ea5e9',
      orangeHover: '#0284c7',
      goldAccent: '#f97316',
      goldLight: '#fb923c',
    },
  },
];

const COLOR_FIELDS = [
  { key: 'primaryNavy', label: 'Primary Navy' },
  { key: 'darkNavy', label: 'Dark Navy' },
  { key: 'deepBlue', label: 'Deep Blue' },
  { key: 'electricAzure', label: 'Accent Azure' },
  { key: 'vibrantOrange', label: 'Primary CTA / Orange' },
  { key: 'orangeHover', label: 'CTA Hover' },
  { key: 'goldAccent', label: 'Gold Accent' },
  { key: 'goldLight', label: 'Gold Highlight' },
  { key: 'whatsappGreen', label: 'WhatsApp Green' },
  { key: 'bgLight', label: 'Page Background' },
  { key: 'surfaceWhite', label: 'Card Surface' },
  { key: 'textMain', label: 'Main Text' },
  { key: 'textMuted', label: 'Muted Text' },
  { key: 'borderLight', label: 'Border Color' },
];

const FONT_OPTIONS = ['Outfit', 'Inter', 'Plus Jakarta Sans', 'Poppins', 'Montserrat', 'DM Sans', 'Space Grotesk', 'Roboto', 'Nunito Sans', 'Open Sans'];

const LOGO_SLOTS = [
  { path: 'public/images/logo.png', url: '/images/logo.png', label: 'Primary Header Logo' },
  { path: 'public/images/logo_white.png', url: '/images/logo_white.png', label: 'White / Footer Logo' },
  { path: 'public/images/We_learn_symbol.png', url: '/images/We_learn_symbol.png', label: 'Brand Symbol / Mark' },
];

const PAGES = [
  { key: '/', label: 'Home Page' },
  { key: '/courses.html', label: 'Courses Catalog' },
  { key: '/course/data-analysis', label: 'Course Detail' },
  { key: '/contact.html', label: 'Contact Page' },
];

export default function FrontendDesignerSection({ singleTab = null }) {
  const [activeTab, setActiveTab] = useState(singleTab || 'visual'); // 'visual' | 'colors' | 'typography' | 'branding'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [cacheBust, setCacheBust] = useState(Date.now());

  const [theme, setTheme] = useState({
    colors: { ...PRESETS[0].colors, whatsappGreen: '#25d366', bgLight: '#f8fafc', surfaceWhite: '#ffffff', textMain: '#0f172a', textMuted: '#64748b', borderLight: '#e2e8f0' },
    typography: { headingFont: 'Outfit', bodyFont: 'Inter', baseFontSize: '16', lineHeight: '1.6', headingTracking: '-0.02' },
    layout: { containerMaxWidth: '1280', radiusSm: '8', radiusMd: '14', radiusLg: '20', showScrollProgress: true, showBackToTop: true, showWhatsApp: true },
    customCss: '',
  });
  const [overrides, setOverrides] = useState({});

  // Branding global replace
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [replacing, setReplacing] = useState(false);

  // Live visual editor states
  const [previewPage, setPreviewPage] = useState('/');
  const [viewport, setViewport] = useState('100%');
  const [editorMode, setEditorMode] = useState('section'); // 'section' | 'element'
  const [inspectEnabled, setInspectEnabled] = useState(false);
  const [selectedEl, setSelectedEl] = useState(null);
  const [sections, setSections] = useState([]);
  const [sectionDetail, setSectionDetail] = useState(null);
  const iframeRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/visual-theme');
      const data = await res.json();
      if (data.success) {
        if (data.theme) setTheme(data.theme);
        setOverrides(data.overrides || {});
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Listen for iframe messages (section discovery + click-to-inspect)
  useEffect(() => {
    const onMessage = (e) => {
      if (e.data?.type === 'WL_ELEMENT_SELECTED' && e.data.payload) {
        setSelectedEl(e.data.payload);
      } else if (e.data?.type === 'WL_SECTIONS_LIST' && Array.isArray(e.data.sections)) {
        setSections(e.data.sections);
        if (e.data.sections.length > 0) {
          iframeRef.current?.contentWindow?.postMessage(
            { type: 'WL_SELECT_SECTION', selector: e.data.sections[0].selector },
            '*'
          );
        }
      } else if (e.data?.type === 'WL_SECTION_DETAIL' && e.data.detail) {
        setSectionDetail(e.data.detail);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const syncInspectToIframe = useCallback(
    (enabled = inspectEnabled) => {
      iframeRef.current?.contentWindow?.postMessage({ type: 'WL_SET_INSPECT', enabled }, '*');
    },
    [inspectEnabled]
  );

  const requestSectionsList = useCallback(() => {
    iframeRef.current?.contentWindow?.postMessage({ type: 'WL_LIST_SECTIONS' }, '*');
  }, []);

  const handleSelectSection = useCallback((selector) => {
    iframeRef.current?.contentWindow?.postMessage({ type: 'WL_SELECT_SECTION', selector }, '*');
  }, []);

  useEffect(() => {
    syncInspectToIframe(editorMode === 'element' && inspectEnabled);
    if (editorMode === 'section') {
      requestSectionsList();
    } else {
      iframeRef.current?.contentWindow?.postMessage({ type: 'WL_CLEAR_HIGHLIGHT' }, '*');
    }
  }, [editorMode, inspectEnabled, syncInspectToIframe, requestSectionsList]);

  const sendLivePreview = (patch, selectorOverride = null) => {
    const sel = selectorOverride || selectedEl?.selector;
    if (!sel) return;
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'WL_PREVIEW_OVERRIDE', selector: sel, patch },
      '*'
    );
  };

  const handleSaveSectionBatch = async (sectionSelector, entries, onSuccess) => {
    setSaving(true);
    try {
      const res = await fetch('/api/visual-theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save_section_batch', page: previewPage, sectionSelector, entries }),
      });
      const data = await res.json();
      if (data.success) {
        setOverrides(data.overrides || {});
        showToast(data.message);
        onSuccess?.();
      } else {
        showToast(data.error || 'Failed to save section.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetSection = async (selectors) => {
    if (!window.confirm('Reset this entire section (and all edited text/buttons/images inside it) back to original?')) return;
    setSaving(true);
    try {
      const res = await fetch('/api/visual-theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_section', page: previewPage, selectors }),
      });
      const data = await res.json();
      if (data.success) {
        setOverrides(data.overrides || {});
        setSectionDetail(null);
        setCacheBust(Date.now());
        showToast(data.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const updateSelectedField = (field, value) => {
    setSelectedEl((prev) => {
      if (!prev) return prev;
      const next = { ...prev, [field]: value };
      const patch = buildPatchFromElement(next);
      sendLivePreview(patch);
      return next;
    });
  };

  function buildPatchFromElement(el) {
    const styles = {};
    if (el.color) styles.color = el.color;
    if (el.backgroundColor) styles['background-color'] = el.backgroundColor;
    if (el.fontSize) styles['font-size'] = `${el.fontSize}px`;
    if (el.fontWeight) styles['font-weight'] = `${el.fontWeight}`;
    if (el.borderRadius !== '' && el.borderRadius !== undefined) styles['border-radius'] = `${el.borderRadius}px`;
    if (el.padding) styles.padding = el.padding;

    return {
      text: el.text,
      src: el.tag === 'img' ? el.src : undefined,
      href: el.tag === 'a' ? el.href : undefined,
      hidden: Boolean(el.hidden),
      styles,
    };
  }

  const handleSaveTheme = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/visual-theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save_theme', theme }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setCacheBust(Date.now());
      } else {
        showToast(data.error || 'Failed to save theme.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetTheme = async () => {
    if (!window.confirm('Reset all theme colors, fonts, layout & custom CSS back to defaults?')) return;
    setSaving(true);
    try {
      const res = await fetch('/api/visual-theme?target=theme', { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setTheme(data.theme);
        setCacheBust(Date.now());
        showToast(data.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveElement = async () => {
    if (!selectedEl?.selector) return;
    setSaving(true);
    try {
      const res = await fetch('/api/visual-theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_override',
          page: selectedEl.page || previewPage,
          selector: selectedEl.selector,
          patch: buildPatchFromElement(selectedEl),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setOverrides(data.overrides || {});
        showToast(data.message);
      } else {
        showToast(data.error || 'Save failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveOverride = async (page, selector) => {
    const res = await fetch('/api/visual-theme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'remove_override', page, selector }),
    });
    const data = await res.json();
    if (data.success) {
      setOverrides(data.overrides || {});
      setSelectedEl(null);
      setCacheBust(Date.now());
      showToast(data.message);
    }
  };

  const handleClearPageOverrides = async () => {
    if (!window.confirm(`Reset ALL visual element overrides on "${previewPage}"?`)) return;
    const res = await fetch(`/api/visual-theme?target=overrides&page=${encodeURIComponent(previewPage)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (data.success) {
      setOverrides(data.overrides || {});
      setSelectedEl(null);
      setCacheBust(Date.now());
      showToast(data.message);
    }
  };

  const handleLogoReplace = async (slot, file) => {
    if (!file) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('replacePath', slot.path);
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setCacheBust(Date.now());
        showToast(`Replaced "${slot.label}" live across all pages!`);
      } else {
        showToast(data.error || 'Replace failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleGlobalTextReplace = async (e) => {
    e.preventDefault();
    if (!findText) return;
    if (!window.confirm(`Replace EVERY occurrence of "${findText}" with "${replaceText}" across ALL frontend files? Backups will be saved automatically.`)) {
      return;
    }
    setReplacing(true);
    try {
      const res = await fetch('/api/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'frontend', action: 'replace_all', find: findText, replace: replaceText }),
      });
      const data = await res.json();
      if (data.success) {
        setCacheBust(Date.now());
        showToast(data.message);
      } else {
        showToast(data.error || 'Replace failed', 'error');
      }
    } finally {
      setReplacing(false);
    }
  };

  const pageOverrideEntries = Object.entries(overrides[previewPage] || {});

  if (loading) {
    return (
      <div className="admin-card p-12 text-center text-slate-400 text-xs">
        <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
        Loading Frontend Designer...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {toast && (
        <div className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm ${toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>
          <span className="flex items-center gap-2">
            {toast.type === 'error' ? <WarningCircle size={16} weight="fill" /> : <CheckCircle size={16} weight="fill" />}
            {toast.message}
          </span>
          <button onClick={() => setToast(null)}><X size={15} weight="bold" /></button>
        </div>
      )}

      {/* Unified Designer Header & Tabs (hidden when rendered as a dedicated single page) */}
      {!singleTab && (
      <div className="admin-card p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-50 to-orange-50 border border-indigo-200/70 flex items-center justify-center shrink-0">
            <FluentIcon name={FLUENT_ICONS.sparkles} size={26} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Frontend Designer (All-in-One)</h2>
            <p className="text-xs text-slate-500">
              Edit every color, font, layout, logo, text, semicolon, and visual element on your website from Backend.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
          {[
            { id: 'visual', label: 'Live Visual Editor', icon: FLUENT_ICONS.eye },
            { id: 'colors', label: 'Colors & Theme', icon: FLUENT_ICONS.star },
            { id: 'typography', label: 'Fonts & Layout', icon: FLUENT_ICONS.edit },
            { id: 'branding', label: 'Logos & Text', icon: FLUENT_ICONS.image },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                activeTab === t.id
                  ? 'bg-[#0a1128] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <FluentIcon name={t.icon} size={15} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>
      )}

      {/* TAB 1: LIVE VISUAL EDITOR */}
      {activeTab === 'visual' && (
        <div className="space-y-4">
          <div className="admin-card p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Content pages">
                {PAGES.map((p) => {
                  const isActive = previewPage === p.key;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setPreviewPage(p.key);
                        setSelectedEl(null);
                      }}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${
                        isActive
                          ? 'bg-[#0a1128] text-white border-[#0a1128] shadow-sm'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px] font-semibold">
                {[
                  { label: 'Desktop', w: '100%' },
                  { label: 'Tablet', w: '768px' },
                  { label: 'Mobile', w: '390px' },
                ].map((vp) => (
                  <button
                    key={vp.label}
                    type="button"
                    onClick={() => setViewport(vp.w)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${viewport === vp.w ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
                  >
                    {vp.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setEditorMode('section');
                    setInspectEnabled(false);
                  }}
                  className={`px-3 py-1 rounded-md transition-colors ${editorMode === 'section' ? 'bg-[#f95738] text-white shadow-sm' : 'text-slate-600'}`}
                >
                  Section Controls
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditorMode('element');
                    setInspectEnabled(true);
                  }}
                  className={`px-3 py-1 rounded-md transition-colors ${editorMode === 'element' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600'}`}
                >
                  Click Element
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCacheBust(Date.now())}
                className="admin-btn-secondary py-1.5"
                title="Reload Preview"
              >
                <ArrowsClockwise size={14} weight="bold" />
              </button>
              <a href={previewPage} target="_blank" rel="noreferrer" className="admin-btn-secondary py-1.5">
                <ArrowSquareOut size={14} weight="bold" />
                <span>Open Live</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Live Interactive Preview Iframe */}
            <div className="xl:col-span-8 admin-card p-3 bg-slate-200/70 flex justify-center overflow-x-auto min-h-[640px]">
              <iframe
                ref={iframeRef}
                key={`${previewPage}-${cacheBust}`}
                src={`${previewPage}?designer_v=${cacheBust}`}
                onLoad={() =>
                  setTimeout(() => {
                    syncInspectToIframe(editorMode === 'element' && inspectEnabled);
                    if (editorMode === 'section') requestSectionsList();
                  }, 350)
                }
                style={{ width: viewport, maxWidth: '100%' }}
                className="h-[680px] bg-white rounded-xl border border-slate-300 shadow-lg transition-all duration-300"
                title="Frontend Live Visual Preview"
              />
            </div>

            {/* Right Studio Panel: Full Section Controls OR Single Element Inspector */}
            <div className="xl:col-span-4 space-y-4">
              {editorMode === 'section' ? (
                <SectionEditorPanel
                  pageKey={previewPage}
                  sections={sections}
                  sectionDetail={sectionDetail}
                  onSelectSection={handleSelectSection}
                  onRefreshSections={requestSectionsList}
                  onPreviewOverride={(sel, patch) => sendLivePreview(patch, sel)}
                  onSaveBatch={handleSaveSectionBatch}
                  onResetSection={handleResetSection}
                  saving={saving}
                  showToast={showToast}
                />
              ) : (
                <>
              <div className="admin-card p-5 space-y-4 max-h-[500px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">Element Inspector</h3>
                  {selectedEl && (
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                      &lt;{selectedEl.tag}&gt;
                    </span>
                  )}
                </div>

                {!selectedEl ? (
                  <div className="py-8 text-center text-xs text-slate-400 space-y-2">
                    <FluentIcon name={FLUENT_ICONS.target} size={32} />
                    <p>Click any heading, paragraph, button, badge, link, or image inside the preview to edit it live.</p>
                  </div>
                ) : (
                  <div className="space-y-3 text-xs">
                    <div className="font-mono text-[10px] bg-slate-100 p-2 rounded-lg text-slate-500 break-all">
                      {selectedEl.selector}
                    </div>

                    {selectedEl.tag !== 'img' && (
                      <div>
                        <label className="admin-label">Text Content</label>
                        <textarea
                          rows={3}
                          value={selectedEl.text}
                          onChange={(e) => updateSelectedField('text', e.target.value)}
                          className="admin-input"
                        />
                      </div>
                    )}

                    {selectedEl.tag === 'img' && (
                      <div>
                        <label className="admin-label">Image URL / Path</label>
                        <input
                          type="text"
                          value={selectedEl.src}
                          onChange={(e) => updateSelectedField('src', e.target.value)}
                          className="admin-input font-mono"
                        />
                      </div>
                    )}

                    {selectedEl.tag === 'a' && (
                      <div>
                        <label className="admin-label">Link Destination (href)</label>
                        <input
                          type="text"
                          value={selectedEl.href}
                          onChange={(e) => updateSelectedField('href', e.target.value)}
                          className="admin-input font-mono"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="admin-label">Text Color</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={selectedEl.color || '#0f172a'}
                            onChange={(e) => updateSelectedField('color', e.target.value)}
                            className="w-9 h-9 rounded-lg border border-slate-200 cursor-pointer"
                          />
                          <input
                            type="text"
                            value={selectedEl.color || ''}
                            onChange={(e) => updateSelectedField('color', e.target.value)}
                            className="admin-input font-mono py-2"
                            placeholder="#0f172a"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="admin-label">Background</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={selectedEl.backgroundColor || '#ffffff'}
                            onChange={(e) => updateSelectedField('backgroundColor', e.target.value)}
                            className="w-9 h-9 rounded-lg border border-slate-200 cursor-pointer"
                          />
                          <input
                            type="text"
                            value={selectedEl.backgroundColor || ''}
                            onChange={(e) => updateSelectedField('backgroundColor', e.target.value)}
                            className="admin-input font-mono py-2"
                            placeholder="auto"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="admin-label">Font Size (px)</label>
                        <input
                          type="number"
                          value={selectedEl.fontSize || ''}
                          onChange={(e) => updateSelectedField('fontSize', e.target.value)}
                          className="admin-input"
                        />
                      </div>

                      <div>
                        <label className="admin-label">Radius (px)</label>
                        <input
                          type="number"
                          value={selectedEl.borderRadius ?? ''}
                          onChange={(e) => updateSelectedField('borderRadius', e.target.value)}
                          className="admin-input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="admin-label">Font Weight</label>
                        <select
                          value={selectedEl.fontWeight || ''}
                          onChange={(e) => updateSelectedField('fontWeight', e.target.value)}
                          className="admin-input"
                        >
                          <option value="">Default</option>
                          {['400', '500', '600', '700', '800', '900'].map((w) => (
                            <option key={w} value={w}>{w}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="admin-label">Padding</label>
                        <input
                          type="text"
                          value={selectedEl.padding || ''}
                          onChange={(e) => updateSelectedField('padding', e.target.value)}
                          className="admin-input font-mono"
                          placeholder="12px 24px"
                        />
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedEl.hidden)}
                        onChange={(e) => updateSelectedField('hidden', e.target.checked)}
                        className="rounded accent-rose-600 w-4 h-4"
                      />
                      <span>Hide this element on live site</span>
                    </label>

                    <div className="pt-3 border-t border-slate-100 flex gap-2">
                      <button type="button" onClick={handleSaveElement} disabled={saving} className="admin-btn-primary flex-1">
                        <FloppyDisk size={14} weight="bold" />
                        <span>{saving ? 'Saving...' : 'Save to Live Site'}</span>
                      </button>
                      <button type="button" onClick={() => setSelectedEl(null)} className="admin-btn-secondary">
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Saved Overrides on this Page */}
              <div className="admin-card p-4 space-y-2.5 max-h-52 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Saved Edits on {previewPage} ({pageOverrideEntries.length})
                  </span>
                  {pageOverrideEntries.length > 0 && (
                    <button type="button" onClick={handleClearPageOverrides} className="text-[10px] font-bold text-rose-600 hover:underline">
                      Reset Page
                    </button>
                  )}
                </div>

                {pageOverrideEntries.length === 0 ? (
                  <p className="text-[11px] text-slate-400">No visual overrides saved on this page yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {pageOverrideEntries.map(([sel]) => (
                      <div key={sel} className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px]">
                        <span className="font-mono text-slate-600 truncate">{sel}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveOverride(previewPage, sel)}
                          className="text-rose-500 hover:text-rose-700 shrink-0"
                          title="Reset element"
                        >
                          <Trash size={12} weight="bold" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COLORS & THEME */}
      {activeTab === 'colors' && (
        <div className="admin-card p-6 space-y-6">
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">One-Click Theme Presets</h3>
            <div className="flex flex-wrap gap-2.5">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setTheme((prev) => ({ ...prev, colors: { ...prev.colors, ...p.colors } }))}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 hover:border-slate-400 bg-white text-xs font-semibold text-slate-700 transition-all"
                >
                  <span className="flex -space-x-1">
                    <span className="w-4 h-4 rounded-full border border-white" style={{ background: p.colors.darkNavy }} />
                    <span className="w-4 h-4 rounded-full border border-white" style={{ background: p.colors.vibrantOrange }} />
                    <span className="w-4 h-4 rounded-full border border-white" style={{ background: p.colors.goldAccent }} />
                  </span>
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
            {COLOR_FIELDS.map((cf) => (
              <div key={cf.key} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <label className="text-[11px] font-bold text-slate-700">{cf.label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme.colors?.[cf.key] || '#000000'}
                    onChange={(e) =>
                      setTheme((prev) => ({ ...prev, colors: { ...prev.colors, [cf.key]: e.target.value } }))
                    }
                    className="w-10 h-9 rounded-lg border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={theme.colors?.[cf.key] || ''}
                    onChange={(e) =>
                      setTheme((prev) => ({ ...prev, colors: { ...prev.colors, [cf.key]: e.target.value } }))
                    }
                    className="admin-input font-mono py-2"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap justify-between gap-2">
            <button type="button" onClick={handleResetTheme} className="admin-btn-secondary text-rose-600 border-rose-200 hover:bg-rose-50">
              Reset Theme Defaults
            </button>
            <button type="button" onClick={handleSaveTheme} disabled={saving} className="admin-btn-primary">
              <FloppyDisk size={14} weight="bold" />
              <span>{saving ? 'Publishing...' : 'Publish Colors Live'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: TYPOGRAPHY, LAYOUT & FLOATING CONTROLS (100% GRAPHICAL) */}
      {activeTab === 'typography' && (
        <div className="admin-card p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="admin-label">Heading Font</label>
              <select
                value={theme.typography.headingFont}
                onChange={(e) => setTheme((prev) => ({ ...prev, typography: { ...prev.typography, headingFont: e.target.value } }))}
                className="admin-input font-semibold"
              >
                {FONT_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="admin-label">Body Font</label>
              <select
                value={theme.typography.bodyFont}
                onChange={(e) => setTheme((prev) => ({ ...prev, typography: { ...prev.typography, bodyFont: e.target.value } }))}
                className="admin-input font-semibold"
              >
                {FONT_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="admin-label">Base Font Size ({theme.typography.baseFontSize}px)</label>
              <input
                type="range"
                min="12"
                max="22"
                value={theme.typography.baseFontSize}
                onChange={(e) => setTheme((prev) => ({ ...prev, typography: { ...prev.typography, baseFontSize: e.target.value } }))}
                className="w-full accent-[#f95738] mt-2"
              />
            </div>
            <div>
              <label className="admin-label">Container Width ({theme.layout.containerMaxWidth}px)</label>
              <input
                type="range"
                min="960"
                max="1600"
                step="20"
                value={theme.layout.containerMaxWidth}
                onChange={(e) => setTheme((prev) => ({ ...prev, layout: { ...prev.layout, containerMaxWidth: e.target.value } }))}
                className="w-full accent-[#f95738] mt-2"
              />
            </div>
            <div>
              <label className="admin-label">Line Height ({theme.typography.lineHeight})</label>
              <input
                type="range"
                step="0.05"
                min="1.2"
                max="2.1"
                value={theme.typography.lineHeight}
                onChange={(e) => setTheme((prev) => ({ ...prev, typography: { ...prev.typography, lineHeight: e.target.value } }))}
                className="w-full accent-[#f95738] mt-2"
              />
            </div>
            <div>
              <label className="admin-label">Card Corner Radius ({theme.layout.radiusLg}px)</label>
              <input
                type="range"
                min="0"
                max="40"
                value={theme.layout.radiusLg}
                onChange={(e) => setTheme((prev) => ({ ...prev, layout: { ...prev.layout, radiusLg: e.target.value } }))}
                className="w-full accent-[#f95738] mt-2"
              />
            </div>
          </div>

          {/* Live Typography Preview Card */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Live Font Preview</div>
            <div style={{ fontFamily: theme.typography.headingFont }} className="text-2xl font-extrabold text-slate-900">
              We Learn. We Assist. We Grow.
            </div>
            <div style={{ fontFamily: theme.typography.bodyFont, fontSize: `${theme.typography.baseFontSize}px`, lineHeight: theme.typography.lineHeight }} className="text-slate-600">
              Master AI, Data Analysis, Web Development, and Digital Marketing with 1:1 guided labs.
            </div>
          </div>

          {/* Visual Button & Shadow Style Pickers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="admin-label mb-0">Button Shape Style</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'sharp', label: 'Sharp', radius: '4px' },
                  { id: 'rounded', label: 'Rounded', radius: '12px' },
                  { id: 'pill', label: 'Pill', radius: '9999px' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme((prev) => ({ ...prev, layout: { ...prev.layout, buttonStyle: opt.id } }))}
                    className={`py-2.5 border text-xs font-bold transition-all ${
                      (theme.layout.buttonStyle || 'rounded') === opt.id
                        ? 'bg-[#f95738] text-white border-[#f95738] shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                    style={{ borderRadius: opt.radius }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="admin-label mb-0">Card Shadow Depth</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'soft', label: 'Soft' },
                  { id: 'medium', label: 'Medium' },
                  { id: 'bold', label: 'Bold' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme((prev) => ({ ...prev, layout: { ...prev.layout, shadowLevel: opt.id } }))}
                    className={`py-2.5 rounded-xl border text-xs font-bold transition-all ${
                      (theme.layout.shadowLevel || 'medium') === opt.id
                        ? 'bg-[#0a1128] text-white border-[#0a1128] shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Floating Widgets Visual Controls */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Floating Widgets</h3>
            <div className="flex flex-wrap gap-6 text-xs font-semibold text-slate-700">
              {[
                { key: 'showScrollProgress', label: 'Top Scroll Progress Bar' },
                { key: 'showBackToTop', label: 'Circular Back-to-Top Button' },
                { key: 'showWhatsApp', label: 'Floating WhatsApp Button' },
              ].map((w) => (
                <label key={w.key} className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={theme.layout[w.key] !== false}
                    onChange={(e) =>
                      setTheme((prev) => ({ ...prev, layout: { ...prev.layout, [w.key]: e.target.checked } }))
                    }
                    className="rounded accent-[#f95738] w-4 h-4"
                  />
                  <span>{w.label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200/70">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">Scroll Button BG</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme.layout.backToTopColor || '#0a1128'}
                    onChange={(e) => setTheme((prev) => ({ ...prev, layout: { ...prev.layout, backToTopColor: e.target.value } }))}
                    className="w-9 h-8 rounded border cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-600">{theme.layout.backToTopColor || '#0a1128'}</span>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">Scroll Ring Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme.layout.backToTopRingColor || '#f95738'}
                    onChange={(e) => setTheme((prev) => ({ ...prev, layout: { ...prev.layout, backToTopRingColor: e.target.value } }))}
                    className="w-9 h-8 rounded border cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-600">{theme.layout.backToTopRingColor || '#f95738'}</span>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">WhatsApp Button Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme.layout.whatsappColor || '#25d366'}
                    onChange={(e) => setTheme((prev) => ({ ...prev, layout: { ...prev.layout, whatsappColor: e.target.value } }))}
                    className="w-9 h-8 rounded border cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-slate-600">{theme.layout.whatsappColor || '#25d366'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap justify-between gap-2">
            <button type="button" onClick={handleResetTheme} className="admin-btn-secondary text-rose-600 border-rose-200 hover:bg-rose-50">
              Reset Defaults
            </button>
            <button type="button" onClick={handleSaveTheme} disabled={saving} className="admin-btn-primary">
              <FloppyDisk size={14} weight="bold" />
              <span>{saving ? 'Publishing...' : 'Publish Fonts & Layout'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: LOGOS & GLOBAL TEXT REPLACE */}
      {activeTab === 'branding' && (
        <div className="space-y-5">
          <div className="admin-card p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Instant Brand Logo Replacement</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {LOGO_SLOTS.map((slot) => (
                <div key={slot.path} className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                  <div className="h-32 bg-[repeating-conic-gradient(#cbd5e1_0%_25%,#f1f5f9_0%_50%)_50%/16px_16px] flex items-center justify-center p-4">
                    <img src={`${slot.url}?v=${cacheBust}`} alt={slot.label} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="text-xs font-bold text-slate-900">{slot.label}</div>
                    <div className="text-[10px] font-mono text-slate-400">{slot.url}</div>
                    <label className="admin-btn-dark w-full cursor-pointer">
                      <CloudArrowUp size={14} weight="bold" />
                      <span>Upload Replacement</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) handleLogoReplace(slot, f);
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleGlobalTextReplace} className="admin-card p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Global Text, Contact & Semicolon Replace</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Instantly replace any phone number, WhatsApp number, email, address, copyright, heading, or punctuation across ALL frontend pages and data files. Backups are saved automatically.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input
                type="text"
                required
                value={findText}
                onChange={(e) => setFindText(e.target.value)}
                placeholder="Find exact text (e.g. +91 6291124527 or ;)"
                className="admin-input md:col-span-5 font-mono"
              />
              <input
                type="text"
                value={replaceText}
                onChange={(e) => setReplaceText(e.target.value)}
                placeholder="Replace with..."
                className="admin-input md:col-span-5 font-mono"
              />
              <button type="submit" disabled={replacing} className="admin-btn-primary md:col-span-2">
                {replacing ? <CircleNotch size={14} className="animate-spin" /> : <MagnifyingGlass size={14} weight="bold" />}
                <span>Replace All</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
