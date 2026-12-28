'use client';
import React, { useState, useEffect, useMemo } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  ArrowSquareOut,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  X,
} from './AdminIcons';

function extractIframeSrc(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';
  if (raw.toLowerCase().includes('<iframe')) {
    const match = raw.match(/src=["']([^"']+)["']/i);
    return match ? match[1] : '';
  }
  return raw;
}

export default function ContactPageManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({
    campusName: '',
    address: '',
    cityRegion: '',
    landmark: '',
    branchCode: '',
    phone: '',
    whatsapp: '',
    whatsappDisplay: '',
    email: '',
    workingHours: '',
    heroSubtitle: '',
    directionsHeading: '',
    directionsIntro: '',
    direction1Title: '',
    direction1Text: '',
    direction2Title: '',
    direction2Text: '',
    mapAddress: '',
    mapEmbedUrl: '',
    mapOpenUrl: '',
    mapZoom: 16,
    mapHeight: 380,
    mapBadgeLabel: '',
    mapStatusBadge: '',
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/contact-page');
        const json = await res.json();
        if (json.success && json.data) {
          setForm((prev) => ({ ...prev, ...json.data }));
        }
      } catch (err) {
        showToast('Failed to load contact page settings: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const previewMapSrc = useMemo(() => {
    const custom = extractIframeSrc(form.mapEmbedUrl);
    if (custom && /^https:\/\//i.test(custom)) return custom;
    const q = encodeURIComponent(form.mapAddress || form.address || 'Amtala, West Bengal');
    const z = Math.min(20, Math.max(8, Number(form.mapZoom) || 16));
    return `https://maps.google.com/maps?q=${q}&t=&z=${z}&ie=UTF8&iwloc=&output=embed`;
  }, [form.mapEmbedUrl, form.mapAddress, form.address, form.mapZoom]);

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/contact-page', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        if (json.data) setForm((prev) => ({ ...prev, ...json.data }));
        showToast(json.message || 'Contact page saved live!');
      } else {
        showToast(json.error || 'Save failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  if (loading) {
    return (
      <div className="admin-card p-12 text-center text-slate-400 text-xs">
        <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
        Loading Contact Page & Map Manager...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {toast && (
        <div className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm ${toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>
          <span className="flex items-center gap-2">
            {toast.type === 'error' ? <WarningCircle size={16} weight="fill" /> : <CheckCircle size={16} weight="fill" />}
            {toast.message}
          </span>
          <button type="button" onClick={() => setToast(null)}><X size={15} weight="bold" /></button>
        </div>
      )}

      {/* Header */}
      <div className="admin-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
            <FluentIcon name={FLUENT_ICONS.globe} size={26} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Contact Page & Live Google Map</h2>
            <p className="text-xs text-slate-500">
              Update your real campus address, phone, WhatsApp, email, working hours, directions, and live Google Map embed.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a href="/contact.html" target="_blank" rel="noreferrer" className="admin-btn-secondary">
            <ArrowSquareOut size={14} weight="bold" />
            <span>View Contact Page</span>
          </a>
          <button type="submit" disabled={saving} className="admin-btn-primary">
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : 'Save Contact & Map'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: All Contact Information */}
        <div className="xl:col-span-7 space-y-5">
          <div className="admin-card p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Primary Contact Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="admin-label">Campus / Office Name</label>
                <input type="text" value={form.campusName} onChange={set('campusName')} className="admin-input font-semibold" />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">Full Street Address</label>
                <textarea rows={2} value={form.address} onChange={set('address')} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">City / District / PIN</label>
                <input type="text" value={form.cityRegion} onChange={set('cityRegion')} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Landmark</label>
                <input type="text" value={form.landmark} onChange={set('landmark')} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Direct Phone Helpline</label>
                <input type="text" value={form.phone} onChange={set('phone')} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">WhatsApp Display Number</label>
                <input type="text" value={form.whatsappDisplay} onChange={set('whatsappDisplay')} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">WhatsApp Link Digits (country code)</label>
                <input type="text" value={form.whatsapp} onChange={set('whatsapp')} className="admin-input font-mono" placeholder="918100492454" />
              </div>
              <div>
                <label className="admin-label">Email Address</label>
                <input type="email" value={form.email} onChange={set('email')} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Working Hours</label>
                <input type="text" value={form.workingHours} onChange={set('workingHours')} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Affiliation / Branch Code</label>
                <input type="text" value={form.branchCode} onChange={set('branchCode')} className="admin-input font-mono" />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">Contact Hero Description</label>
                <textarea rows={2} value={form.heroSubtitle} onChange={set('heroSubtitle')} className="admin-input" />
              </div>
            </div>
          </div>

          <div className="admin-card p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">How to Reach Directions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="admin-label">Directions Heading</label>
                <input type="text" value={form.directionsHeading} onChange={set('directionsHeading')} className="admin-input font-semibold" />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">Directions Intro</label>
                <textarea rows={2} value={form.directionsIntro} onChange={set('directionsIntro')} className="admin-input" />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">Route 1 Title</label>
                <input type="text" value={form.direction1Title} onChange={set('direction1Title')} className="admin-input" />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">Route 1 Description</label>
                <textarea rows={2} value={form.direction1Text} onChange={set('direction1Text')} className="admin-input" />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">Route 2 Title</label>
                <input type="text" value={form.direction2Title} onChange={set('direction2Title')} className="admin-input" />
              </div>
              <div className="sm:col-span-2">
                <label className="admin-label">Route 2 Description</label>
                <textarea rows={2} value={form.direction2Text} onChange={set('direction2Text')} className="admin-input" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Google Map Settings & Preview */}
        <div className="xl:col-span-5 space-y-5">
          <div className="admin-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Google Map Control</h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                Live Preview
              </span>
            </div>

            <div>
              <label className="admin-label">Real Map Location / Address</label>
              <input
                type="text"
                value={form.mapAddress}
                onChange={set('mapAddress')}
                className="admin-input font-medium"
                placeholder="Type your real address, place name, or lat,lng"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Updates the interactive Google Map immediately — no API key required.
              </p>
            </div>

            <div>
              <label className="admin-label">Custom Google Maps Embed URL (optional)</label>
              <input
                type="text"
                value={form.mapEmbedUrl}
                onChange={set('mapEmbedUrl')}
                className="admin-input font-mono text-[11px]"
                placeholder='Paste Google Maps embed URL or full <iframe> tag'
              />
            </div>

            <div>
              <label className="admin-label">&ldquo;Open in Google Maps&rdquo; Button Link</label>
              <input
                type="url"
                value={form.mapOpenUrl}
                onChange={set('mapOpenUrl')}
                className="admin-input font-mono text-[11px]"
                placeholder="https://maps.google.com/?q=..."
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="admin-label">Map Badge Label</label>
                <input type="text" value={form.mapBadgeLabel} onChange={set('mapBadgeLabel')} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Status Badge</label>
                <input type="text" value={form.mapStatusBadge} onChange={set('mapStatusBadge')} className="admin-input" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-[10px] font-bold text-slate-600 mb-1">
                  <span>Zoom Level</span>
                  <span className="font-mono">{form.mapZoom}</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="19"
                  value={form.mapZoom}
                  onChange={(e) => setForm((p) => ({ ...p, mapZoom: Number(e.target.value) }))}
                  className="w-full accent-[#f95738]"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10px] font-bold text-slate-600 mb-1">
                  <span>Map Height</span>
                  <span className="font-mono">{form.mapHeight}px</span>
                </div>
                <input
                  type="range"
                  min="260"
                  max="560"
                  step="10"
                  value={form.mapHeight}
                  onChange={(e) => setForm((p) => ({ ...p, mapHeight: Number(e.target.value) }))}
                  className="w-full accent-[#f95738]"
                />
              </div>
            </div>

            {/* Live Embedded Google Map Preview */}
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
              <iframe
                src={previewMapSrc}
                width="100%"
                height={Math.min(360, Number(form.mapHeight) || 320)}
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Live Google Map Preview"
              />
            </div>

            <button type="submit" disabled={saving} className="admin-btn-primary w-full py-3">
              {saving ? <CircleNotch size={15} className="animate-spin" /> : <FloppyDisk size={15} weight="bold" />}
              <span>{saving ? 'Publishing...' : 'Save Contact Page & Google Map Live'}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
