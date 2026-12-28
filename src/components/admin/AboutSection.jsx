'use client';
import React, { useState, useEffect } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  Eye,
  X,
  Plus,
  Trash,
  CircleNotch,
  CheckCircle,
  WarningCircle,
} from './AdminIcons';
import ImageUploader from './ImageUploader';
import { hasPermission, PERMISSIONS } from '@/lib/rbac';

export default function AboutSection({ currentUser }) {
  const canEdit = hasPermission(currentUser?.role, PERMISSIONS.ABOUT_EDIT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState(canEdit ? 'editor' : 'preview');

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    content: '',
    mission: '',
    vision: '',
    stats_json: '[]',
    banner_url: '/images/award_hero.png',
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/about');
        const data = await res.json();
        if (data.success && data.data) {
          setFormData({
            title: data.data.title || '',
            subtitle: data.data.subtitle || '',
            content: data.data.content || '',
            mission: data.data.mission || '',
            vision: data.data.vision || '',
            stats_json: data.data.stats_json || '[]',
            banner_url: data.data.banner_url || '/images/award_hero.png',
          });
        }
      } catch (err) {
        showToast('Failed to load About page: ' + err.message, 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      const res = await fetch('/api/about', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        showToast('About page published successfully!');
      } else {
        showToast(data.error || 'Failed to update About page', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  let statsList = [];
  try {
    statsList = JSON.parse(formData.stats_json || '[]');
  } catch (e) {
    statsList = [];
  }

  return (
    <div className="space-y-5">
      {toast && (
        <div className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm ${toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>
          <span className="flex items-center gap-2">
            {toast.type === 'error' ? <WarningCircle size={16} weight="fill" /> : <CheckCircle size={16} weight="fill" />}
            {toast.message}
          </span>
          <button onClick={() => setToast(null)}><X size={15} weight="bold" /></button>
        </div>
      )}

      {/* Header */}
      <div className="admin-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200/70 flex items-center justify-center shrink-0">
            <FluentIcon name={FLUENT_ICONS.about} size={26} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">About Us Content</h2>
            <p className="text-xs text-slate-500">
              {canEdit ? 'Edit headline, mission, vision, banner, and key statistics.' : 'Read-only preview based on your assigned role.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {canEdit && (
            <div className="bg-slate-100 p-1 rounded-xl border border-slate-200 flex text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('editor')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${activeTab === 'editor' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1 transition-all ${activeTab === 'preview' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <Eye size={13} weight="bold" />
                Preview
              </button>
            </div>
          )}

          {canEdit && (
            <button type="button" onClick={handleSubmit} disabled={saving || loading} className="admin-btn-primary">
              <FloppyDisk size={14} weight="bold" />
              <span>{saving ? 'Saving...' : 'Save & Publish'}</span>
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="admin-card p-12 text-center text-slate-400 text-xs">
          <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
          Loading About content...
        </div>
      ) : activeTab === 'editor' && canEdit ? (
        <form onSubmit={handleSubmit} className="admin-card p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="admin-label">Headline Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="admin-input text-sm font-semibold"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="admin-label">Subtitle / Tagline</label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                className="admin-input"
              />
            </div>

            <div className="md:col-span-2">
              <ImageUploader
                value={formData.banner_url}
                onChange={(url) => setFormData({ ...formData, banner_url: url })}
                recommendedSize="1400 × 968 px"
                label="Hero Banner Image"
              />
            </div>

            <div className="md:col-span-2">
              <label className="admin-label">Full Story & Description</label>
              <textarea
                rows={4}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label flex items-center gap-1.5">
                <FluentIcon name={FLUENT_ICONS.target} size={15} />
                Mission Statement
              </label>
              <textarea
                rows={3}
                value={formData.mission}
                onChange={(e) => setFormData({ ...formData, mission: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label flex items-center gap-1.5">
                <FluentIcon name={FLUENT_ICONS.lightbulb} size={15} />
                Vision Statement
              </label>
              <textarea
                rows={3}
                value={formData.vision}
                onChange={(e) => setFormData({ ...formData, vision: e.target.value })}
                className="admin-input"
              />
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="admin-label mb-0">Key Statistics</label>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...statsList, { label: 'New Metric', value: '100+' }];
                    setFormData({ ...formData, stats_json: JSON.stringify(next) });
                  }}
                  className="admin-btn-secondary py-1.5 px-3 text-[11px]"
                >
                  <Plus size={12} weight="bold" />
                  <span>Add Stat</span>
                </button>
              </div>
              <div className="space-y-2">
                {statsList.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-400">
                    No statistics yet — click &ldquo;Add Stat&rdquo; to create one.
                  </div>
                ) : (
                  statsList.map((stat, i) => (
                    <div key={i} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <input
                        type="text"
                        value={stat.value || ''}
                        onChange={(e) => {
                          const next = statsList.map((s, idx) => (idx === i ? { ...s, value: e.target.value } : s));
                          setFormData({ ...formData, stats_json: JSON.stringify(next) });
                        }}
                        placeholder="15,000+"
                        className="admin-input w-32 font-extrabold text-[#f95738] py-2"
                      />
                      <input
                        type="text"
                        value={stat.label || ''}
                        onChange={(e) => {
                          const next = statsList.map((s, idx) => (idx === i ? { ...s, label: e.target.value } : s));
                          setFormData({ ...formData, stats_json: JSON.stringify(next) });
                        }}
                        placeholder="Learners Trained"
                        className="admin-input flex-1 py-2"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = statsList.filter((_, idx) => idx !== i);
                          setFormData({ ...formData, stats_json: JSON.stringify(next) });
                        }}
                        className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                        title="Remove statistic"
                      >
                        <Trash size={14} weight="bold" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button type="submit" disabled={saving} className="admin-btn-primary">
              <FloppyDisk size={14} weight="bold" />
              <span>{saving ? 'Saving...' : 'Save & Publish Changes'}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="admin-card p-8 space-y-6">
          <div className="border-b border-slate-100 pb-6 text-center max-w-2xl mx-auto">
            <span className="px-3 py-1 bg-orange-50 text-orange-700 border border-orange-200 rounded-full font-bold text-[10px] tracking-wider uppercase">
              About Us
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-3">{formData.title || 'Headline Title'}</h3>
            <p className="text-slate-500 text-sm mt-2">{formData.subtitle}</p>
          </div>

          <div className="max-w-3xl mx-auto text-slate-700 text-xs leading-relaxed space-y-2">
            <h4 className="font-bold text-slate-900 text-sm">Our Story</h4>
            <p>{formData.content}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            <div className="bg-blue-50/60 p-5 rounded-2xl border border-blue-100">
              <h4 className="font-bold text-blue-900 text-xs flex items-center gap-2 mb-2">
                <FluentIcon name={FLUENT_ICONS.target} size={18} />
                Our Mission
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed">{formData.mission}</p>
            </div>
            <div className="bg-emerald-50/60 p-5 rounded-2xl border border-emerald-100">
              <h4 className="font-bold text-emerald-900 text-xs flex items-center gap-2 mb-2">
                <FluentIcon name={FLUENT_ICONS.lightbulb} size={18} />
                Our Vision
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed">{formData.vision}</p>
            </div>
          </div>

          {statsList.length > 0 && (
            <div className="bg-[#0a1128] text-white p-6 rounded-2xl max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              {statsList.map((stat, i) => (
                <div key={i}>
                  <div className="text-xl font-extrabold text-[#f95738]">{stat.value}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
