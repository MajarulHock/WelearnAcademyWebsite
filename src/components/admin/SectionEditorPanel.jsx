'use client';
import React, { useState, useEffect } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  CloudArrowUp,
  ArrowsClockwise,
  CircleNotch,
} from './AdminIcons';

const GRADIENT_DIRS = [
  { label: '→', value: '90deg' },
  { label: '↘', value: '135deg' },
  { label: '↓', value: '180deg' },
  { label: '↙', value: '225deg' },
];

export default function SectionEditorPanel({
  pageKey,
  sections,
  sectionDetail,
  onSelectSection,
  onRefreshSections,
  onPreviewOverride,
  onSaveBatch,
  onResetSection,
  saving,
  showToast,
}) {
  const [subTab, setSubTab] = useState('style'); // 'style' | 'text' | 'buttons' | 'images'
  const [bgMode, setBgMode] = useState('solid'); // 'solid' | 'gradient' | 'image'
  const [secStyle, setSecStyle] = useState({
    backgroundColor: '',
    gradStart: '#0a1128',
    gradEnd: '#1e3a8a',
    gradDir: '135deg',
    bgImage: '',
    overlayOpacity: 50,
    color: '',
    headingColor: '',
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    borderRadius: 0,
    minHeight: 0,
    opacity: 1,
    textAlign: 'left',
    hidden: false,
  });

  const [dirtyItems, setDirtyItems] = useState({}); // { selector: itemState }
  const [styleDirty, setStyleDirty] = useState(false);
  const [uploadingSel, setUploadingSel] = useState(null);

  // Sync editor fields when a new section is loaded from iframe
  useEffect(() => {
    if (!sectionDetail) return;
    setBgMode('solid');
    setSecStyle({
      backgroundColor: sectionDetail.styles.backgroundColor || '',
      gradStart: sectionDetail.styles.backgroundColor || '#0a1128',
      gradEnd: '#1e3a8a',
      gradDir: '135deg',
      bgImage: '',
      overlayOpacity: 45,
      color: sectionDetail.styles.color || '',
      headingColor: '',
      paddingTop: sectionDetail.styles.paddingTop || 0,
      paddingBottom: sectionDetail.styles.paddingBottom || 0,
      paddingLeft: sectionDetail.styles.paddingLeft || 0,
      paddingRight: sectionDetail.styles.paddingRight || 0,
      borderRadius: sectionDetail.styles.borderRadius || 0,
      minHeight: sectionDetail.styles.minHeight || 0,
      opacity: sectionDetail.styles.opacity ?? 1,
      textAlign: sectionDetail.styles.textAlign || 'left',
      hidden: Boolean(sectionDetail.styles.hidden),
    });
    setDirtyItems({});
    setStyleDirty(false);
  }, [sectionDetail]);

  const buildSectionPatch = (st, mode) => {
    const styles = {};
    if (mode === 'solid' && st.backgroundColor) {
      styles['background-color'] = st.backgroundColor;
      styles['background-image'] = 'none';
    } else if (mode === 'gradient') {
      styles['background-image'] = `linear-gradient(${st.gradDir}, ${st.gradStart}, ${st.gradEnd})`;
    } else if (mode === 'image' && st.bgImage) {
      const alpha = (Number(st.overlayOpacity) || 0) / 100;
      styles['background-image'] = `linear-gradient(rgba(10,17,40,${alpha}), rgba(10,17,40,${alpha})), url("${st.bgImage}")`;
      styles['background-size'] = 'cover';
      styles['background-position'] = 'center';
    }
    if (st.color) styles.color = st.color;
    styles['padding-top'] = `${Number(st.paddingTop) || 0}px`;
    styles['padding-bottom'] = `${Number(st.paddingBottom) || 0}px`;
    styles['padding-left'] = `${Number(st.paddingLeft) || 0}px`;
    styles['padding-right'] = `${Number(st.paddingRight) || 0}px`;
    styles['border-radius'] = `${Number(st.borderRadius) || 0}px`;
    if (Number(st.minHeight) > 0) styles['min-height'] = `${Number(st.minHeight)}px`;
    styles.opacity = `${st.opacity}`;
    if (st.textAlign) styles['text-align'] = st.textAlign;

    return {
      styles,
      headingColor: st.headingColor || undefined,
      hidden: Boolean(st.hidden),
    };
  };

  const updateSec = (patchObj, nextBgMode = bgMode) => {
    const next = { ...secStyle, ...patchObj };
    setSecStyle(next);
    setStyleDirty(true);
    if (sectionDetail?.selector) {
      onPreviewOverride(sectionDetail.selector, buildSectionPatch(next, nextBgMode));
    }
  };

  const switchBgMode = (mode) => {
    setBgMode(mode);
    setStyleDirty(true);
    if (sectionDetail?.selector) {
      onPreviewOverride(sectionDetail.selector, buildSectionPatch(secStyle, mode));
    }
  };

  const getItemValue = (item) => dirtyItems[item.selector] || item;

  const updateItem = (item, patch) => {
    const current = getItemValue(item);
    const updated = { ...current, ...patch };
    setDirtyItems((prev) => ({ ...prev, [item.selector]: updated }));

    const previewStyles = {};
    if (updated.color) previewStyles.color = updated.color;
    if (updated.backgroundColor) previewStyles['background-color'] = updated.backgroundColor;
    if (updated.fontSize) previewStyles['font-size'] = `${updated.fontSize}px`;

    onPreviewOverride(item.selector, {
      text: updated.kind !== 'image' ? updated.text : undefined,
      src: updated.kind === 'image' ? updated.src : undefined,
      href: updated.kind === 'button' && updated.tag === 'a' ? updated.href : undefined,
      hidden: Boolean(updated.hidden),
      styles: previewStyles,
    });
  };

  const handleUploadImage = async (file, onDone, key) => {
    if (!file) return;
    setUploadingSel(key);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success && data.url) {
        onDone(data.url);
        showToast?.('Image uploaded — click "Save Section Live" to apply permanently.');
      } else {
        showToast?.(data.error || 'Upload failed', 'error');
      }
    } finally {
      setUploadingSel(null);
    }
  };

  const handleSaveAll = () => {
    if (!sectionDetail) return;
    const entries = {};

    if (styleDirty) {
      entries[sectionDetail.selector] = buildSectionPatch(secStyle, bgMode);
    }
    for (const [sel, item] of Object.entries(dirtyItems)) {
      const styles = {};
      if (item.color) styles.color = item.color;
      if (item.backgroundColor) styles['background-color'] = item.backgroundColor;
      if (item.fontSize) styles['font-size'] = `${item.fontSize}px`;
      entries[sel] = {
        text: item.kind !== 'image' ? item.text : undefined,
        src: item.kind === 'image' ? item.src : undefined,
        href: item.kind === 'button' && item.tag === 'a' ? item.href : undefined,
        hidden: Boolean(item.hidden),
        styles,
      };
    }

    if (Object.keys(entries).length === 0) {
      showToast?.('No changes in this section yet.', 'error');
      return;
    }
    onSaveBatch(sectionDetail.selector, entries, () => {
      setStyleDirty(false);
      setDirtyItems({});
    });
  };

  const handleReset = () => {
    if (!sectionDetail) return;
    const selectors = [sectionDetail.selector, ...sectionDetail.items.map((i) => i.selector)];
    onResetSection(selectors);
  };

  const headingsAndTexts = (sectionDetail?.items || []).filter((i) => i.kind === 'heading' || i.kind === 'text');
  const buttons = (sectionDetail?.items || []).filter((i) => i.kind === 'button');
  const images = (sectionDetail?.items || []).filter((i) => i.kind === 'image');
  const totalChanges = (styleDirty ? 1 : 0) + Object.keys(dirtyItems).length;

  return (
    <div className="space-y-3">
      {/* Section Picker */}
      <div className="admin-card p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            1. Choose Section on {pageKey} ({sections.length})
          </span>
          <button
            type="button"
            onClick={onRefreshSections}
            className="text-slate-500 hover:text-slate-900 p-1 rounded hover:bg-slate-100"
            title="Rescan sections"
          >
            <ArrowsClockwise size={13} weight="bold" />
          </button>
        </div>

        <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
          {sections.length === 0 ? (
            <p className="text-[11px] text-slate-400 py-2">Scanning page sections...</p>
          ) : (
            sections.map((sec) => {
              const active = sectionDetail?.selector === sec.selector;
              return (
                <button
                  key={sec.selector}
                  type="button"
                  onClick={() => onSelectSection(sec.selector)}
                  className={`w-full text-left px-2.5 py-2 rounded-xl border text-[11px] transition-all flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-[#0a1128] text-white border-[#0a1128] font-bold shadow-sm'
                      : 'bg-slate-50 hover:bg-orange-50 text-slate-700 border-slate-200 hover:border-orange-200'
                  }`}
                >
                  <span className="truncate">{sec.label}</span>
                  <span className={`text-[9px] font-mono shrink-0 px-1.5 py-0.5 rounded ${active ? 'bg-white/15 text-orange-200' : 'bg-white text-slate-400 border border-slate-200'}`}>
                    {sec.counts.headings}H · {sec.counts.images}I
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Selected Section Graphical Studio */}
      {sectionDetail && (
        <div className="admin-card overflow-hidden flex flex-col max-h-[540px]">
          {/* Tabs */}
          <div className="px-3 pt-3 pb-2 bg-slate-50 border-b border-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-slate-900 truncate">
                {sectionDetail.label}
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="text-[10px] font-bold text-rose-600 hover:underline shrink-0"
              >
                Reset Section
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1 bg-slate-200/70 p-0.5 rounded-lg text-[10px] font-bold">
              {[
                { id: 'style', label: 'Style' },
                { id: 'text', label: `Text (${headingsAndTexts.length})` },
                { id: 'buttons', label: `Btns (${buttons.length})` },
                { id: 'images', label: `Img (${images.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`py-1.5 rounded-md transition-colors ${subTab === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="p-4 overflow-y-auto flex-1 space-y-4 text-xs">
            {/* STYLE TAB */}
            {subTab === 'style' && (
              <>
                <div className="space-y-2">
                  <label className="admin-label mb-0">Background Type</label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-[11px] font-bold">
                    {['solid', 'gradient', 'image'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => switchBgMode(m)}
                        className={`py-1.5 rounded-lg capitalize ${bgMode === m ? 'bg-[#0a1128] text-white' : 'text-slate-600'}`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  {bgMode === 'solid' && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="color"
                        value={secStyle.backgroundColor || '#0a1128'}
                        onChange={(e) => updateSec({ backgroundColor: e.target.value })}
                        className="w-10 h-9 rounded-lg border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={secStyle.backgroundColor}
                        onChange={(e) => updateSec({ backgroundColor: e.target.value })}
                        className="admin-input font-mono py-2"
                        placeholder="transparent"
                      />
                    </div>
                  )}

                  {bgMode === 'gradient' && (
                    <div className="space-y-2 pt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-1.5">
                          <input type="color" value={secStyle.gradStart} onChange={(e) => updateSec({ gradStart: e.target.value })} className="w-9 h-8 rounded border cursor-pointer" />
                          <span className="text-[10px] font-mono text-slate-500">Start</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input type="color" value={secStyle.gradEnd} onChange={(e) => updateSec({ gradEnd: e.target.value })} className="w-9 h-8 rounded border cursor-pointer" />
                          <span className="text-[10px] font-mono text-slate-500">End</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {GRADIENT_DIRS.map((d) => (
                          <button
                            key={d.value}
                            type="button"
                            onClick={() => updateSec({ gradDir: d.value })}
                            className={`flex-1 py-1.5 rounded-lg border font-bold text-xs ${secStyle.gradDir === d.value ? 'bg-[#f95738] text-white border-[#f95738]' : 'bg-white text-slate-600 border-slate-200'}`}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {bgMode === 'image' && (
                    <div className="space-y-2 pt-1">
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={secStyle.bgImage}
                          onChange={(e) => updateSec({ bgImage: e.target.value })}
                          className="admin-input font-mono py-2"
                          placeholder="/images/banner_2_ecommerce_analytics.png"
                        />
                        <label className="admin-btn-dark px-3 py-2 cursor-pointer shrink-0">
                          {uploadingSel === '__bg__' ? <CircleNotch size={13} className="animate-spin" /> : <CloudArrowUp size={14} weight="bold" />}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleUploadImage(e.target.files?.[0], (url) => updateSec({ bgImage: url }), '__bg__')}
                          />
                        </label>
                      </div>
                      <div>
                        <div className="flex justify-between text-[10px] text-slate-500 font-semibold">
                          <span>Dark Overlay</span>
                          <span>{secStyle.overlayOpacity}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="90"
                          value={secStyle.overlayOpacity}
                          onChange={(e) => updateSec({ overlayOpacity: Number(e.target.value) })}
                          className="w-full accent-[#f95738]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Colors */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="admin-label">Heading Color</label>
                    <div className="flex items-center gap-1.5">
                      <input type="color" value={secStyle.headingColor || '#0f172a'} onChange={(e) => updateSec({ headingColor: e.target.value })} className="w-9 h-8 rounded border cursor-pointer" />
                      <input type="text" value={secStyle.headingColor} onChange={(e) => updateSec({ headingColor: e.target.value })} className="admin-input font-mono py-1.5" placeholder="auto" />
                    </div>
                  </div>
                  <div>
                    <label className="admin-label">Body Text Color</label>
                    <div className="flex items-center gap-1.5">
                      <input type="color" value={secStyle.color || '#0f172a'} onChange={(e) => updateSec({ color: e.target.value })} className="w-9 h-8 rounded border cursor-pointer" />
                      <input type="text" value={secStyle.color} onChange={(e) => updateSec({ color: e.target.value })} className="admin-input font-mono py-1.5" placeholder="auto" />
                    </div>
                  </div>
                </div>

                {/* Spacing Sliders */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <label className="admin-label mb-0">Spacing & Dimensions</label>
                  {[
                    { key: 'paddingTop', label: 'Top Padding', max: 200 },
                    { key: 'paddingBottom', label: 'Bottom Padding', max: 200 },
                    { key: 'paddingLeft', label: 'Left Padding', max: 120 },
                    { key: 'paddingRight', label: 'Right Padding', max: 120 },
                    { key: 'minHeight', label: 'Min Height', max: 900 },
                    { key: 'borderRadius', label: 'Corner Radius', max: 60 },
                  ].map((sl) => (
                    <div key={sl.key}>
                      <div className="flex justify-between text-[10px] font-semibold text-slate-600">
                        <span>{sl.label}</span>
                        <span className="font-mono">{secStyle[sl.key]}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={sl.max}
                        value={secStyle[sl.key]}
                        onChange={(e) => updateSec({ [sl.key]: Number(e.target.value) })}
                        className="w-full accent-[#f95738]"
                      />
                    </div>
                  ))}
                  <div>
                    <div className="flex justify-between text-[10px] font-semibold text-slate-600">
                      <span>Opacity</span>
                      <span className="font-mono">{Math.round(secStyle.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={secStyle.opacity}
                      onChange={(e) => updateSec({ opacity: Number(e.target.value) })}
                      className="w-full accent-[#f95738]"
                    />
                  </div>
                </div>

                {/* Alignment + Visibility */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <label className="admin-label mb-0">Text Alignment</label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-[11px] font-bold">
                    {['left', 'center', 'right'].map((al) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => updateSec({ textAlign: al })}
                        className={`py-1.5 rounded-lg capitalize ${secStyle.textAlign === al ? 'bg-[#0a1128] text-white' : 'text-slate-600'}`}
                      >
                        {al}
                      </button>
                    ))}
                  </div>

                  <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700 pt-1">
                    <input
                      type="checkbox"
                      checked={Boolean(secStyle.hidden)}
                      onChange={(e) => updateSec({ hidden: e.target.checked })}
                      className="rounded accent-rose-600 w-4 h-4"
                    />
                    <span>Hide entire section on live site</span>
                  </label>
                </div>
              </>
            )}

            {/* TEXT TAB */}
            {subTab === 'text' && (
              <div className="space-y-3">
                {headingsAndTexts.length === 0 ? (
                  <p className="text-center text-slate-400 py-6">No headings or paragraphs found in this section.</p>
                ) : (
                  headingsAndTexts.map((raw) => {
                    const it = getItemValue(raw);
                    return (
                      <div key={raw.selector} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 uppercase">
                            {raw.tag}
                          </span>
                          <label className="inline-flex items-center gap-1 text-[10px] text-slate-500 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(it.hidden)}
                              onChange={(e) => updateItem(raw, { hidden: e.target.checked })}
                              className="rounded accent-rose-600"
                            />
                            Hide
                          </label>
                        </div>
                        <textarea
                          rows={raw.kind === 'heading' ? 2 : 3}
                          value={it.text}
                          onChange={(e) => updateItem(raw, { text: e.target.value })}
                          className="admin-input py-2"
                        />
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={it.color || '#0f172a'}
                            onChange={(e) => updateItem(raw, { color: e.target.value })}
                            className="w-8 h-7 rounded border cursor-pointer"
                          />
                          <input
                            type="number"
                            value={it.fontSize || ''}
                            onChange={(e) => updateItem(raw, { fontSize: e.target.value })}
                            className="admin-input py-1 w-20 font-mono"
                            placeholder="px"
                          />
                          <span className="text-[10px] text-slate-400">px</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* BUTTONS TAB */}
            {subTab === 'buttons' && (
              <div className="space-y-3">
                {buttons.length === 0 ? (
                  <p className="text-center text-slate-400 py-6">No buttons or links found in this section.</p>
                ) : (
                  buttons.map((raw) => {
                    const it = getItemValue(raw);
                    return (
                      <div key={raw.selector} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-50 border border-orange-200 text-orange-700 uppercase">
                            {raw.tag}
                          </span>
                          <label className="inline-flex items-center gap-1 text-[10px] text-slate-500 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(it.hidden)}
                              onChange={(e) => updateItem(raw, { hidden: e.target.checked })}
                              className="rounded accent-rose-600"
                            />
                            Hide
                          </label>
                        </div>
                        <input
                          type="text"
                          value={it.text}
                          onChange={(e) => updateItem(raw, { text: e.target.value })}
                          className="admin-input py-1.5 font-semibold"
                          placeholder="Label"
                        />
                        {raw.tag === 'a' && (
                          <input
                            type="text"
                            value={it.href}
                            onChange={(e) => updateItem(raw, { href: e.target.value })}
                            className="admin-input py-1.5 font-mono text-[11px]"
                            placeholder="https:// or /courses.html"
                          />
                        )}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <input type="color" value={it.color || '#ffffff'} onChange={(e) => updateItem(raw, { color: e.target.value })} className="w-7 h-7 rounded border cursor-pointer" />
                            <span className="text-[10px] text-slate-500">Text</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <input type="color" value={it.backgroundColor || '#f95738'} onChange={(e) => updateItem(raw, { backgroundColor: e.target.value })} className="w-7 h-7 rounded border cursor-pointer" />
                            <span className="text-[10px] text-slate-500">BG</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* IMAGES TAB */}
            {subTab === 'images' && (
              <div className="space-y-3">
                {images.length === 0 ? (
                  <p className="text-center text-slate-400 py-6">No images found in this section.</p>
                ) : (
                  images.map((raw) => {
                    const it = getItemValue(raw);
                    return (
                      <div key={raw.selector} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center gap-3">
                          <img src={it.src} alt={it.alt} className="w-16 h-12 object-contain bg-slate-900 rounded-lg border border-slate-300 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-slate-800 truncate">{it.alt}</div>
                            <label className="inline-flex items-center gap-1 text-[10px] text-slate-500 cursor-pointer mt-0.5">
                              <input
                                type="checkbox"
                                checked={Boolean(it.hidden)}
                                onChange={(e) => updateItem(raw, { hidden: e.target.checked })}
                                className="rounded accent-rose-600"
                              />
                              Hide image
                            </label>
                          </div>
                        </div>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={it.src}
                            onChange={(e) => updateItem(raw, { src: e.target.value })}
                            className="admin-input py-1.5 font-mono text-[11px]"
                          />
                          <label className="admin-btn-dark px-3 py-1.5 cursor-pointer shrink-0">
                            {uploadingSel === raw.selector ? <CircleNotch size={13} className="animate-spin" /> : <CloudArrowUp size={13} weight="bold" />}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleUploadImage(e.target.files?.[0], (url) => updateItem(raw, { src: url }), raw.selector)}
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Sticky Save Footer */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center gap-2">
            <button
              type="button"
              disabled={saving || totalChanges === 0}
              onClick={handleSaveAll}
              className="admin-btn-primary flex-1"
            >
              {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
              <span>{saving ? 'Saving...' : totalChanges > 0 ? `Save Section Live (${totalChanges})` : 'No Changes Yet'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
