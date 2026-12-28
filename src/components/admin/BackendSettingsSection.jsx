'use client';
import React, { useState, useEffect } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  ArrowsClockwise,
  CheckCircle,
  WarningCircle,
  CircleNotch,
  Eye,
  EyeSlash,
  X,
} from './AdminIcons';

export default function BackendSettingsSection({ refreshStats }) {
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [changePassword, setChangePassword] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [formData, setFormData] = useState({
    host: 'localhost',
    port: '3306',
    user: 'root',
    password: '',
    database: 'we_learn',
    appUrl: 'http://localhost:3000',
    hasPassword: false,
    nodeEnv: 'development',
  });

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/backend-config');
        const data = await res.json();
        if (data.success && data.data) {
          setFormData((prev) => ({
            ...prev,
            host: data.data.host || 'localhost',
            port: data.data.port || '3306',
            user: data.data.user ?? 'root',
            database: data.data.database || 'we_learn',
            appUrl: data.data.appUrl || 'http://localhost:3000',
            hasPassword: Boolean(data.data.hasPassword),
            nodeEnv: data.data.nodeEnv || 'development',
          }));
        }
      } catch (err) {
        setFeedback({ type: 'error', message: 'Failed to load backend config: ' + err.message });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAction = async (action) => {
    setFeedback(null);
    if (action === 'test') setTesting(true);
    else setSaving(true);

    try {
      const res = await fetch('/api/backend-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          host: formData.host,
          port: formData.port,
          user: formData.user,
          database: formData.database,
          appUrl: formData.appUrl,
          changePassword,
          password: changePassword ? formData.password : undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({ type: 'success', message: data.message });
        if (action === 'save') {
          setFormData((prev) => ({
            ...prev,
            hasPassword: changePassword ? Boolean(prev.password) : prev.hasPassword,
            password: '',
          }));
          setChangePassword(false);
          refreshStats?.();
        }
      } else {
        setFeedback({ type: 'error', message: data.error || 'Operation failed.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setTesting(false);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-card p-12 text-center text-slate-400 text-xs">
        <CircleNotch size={20} className="animate-spin inline mr-2 text-[#f95738]" />
        Loading backend configuration...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="admin-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
            <FluentIcon name={FLUENT_ICONS.settings} size={28} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Backend Connection & Configuration</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Switch or update your MySQL backend database and API base URL live — connection is tested before saving to <code className="font-mono bg-slate-100 px-1 rounded">.env</code>.
            </p>
          </div>
        </div>
        <span className="self-start md:self-center px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wide">
          {formData.nodeEnv}
        </span>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-start justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.type === 'success' ? (
              <CheckCircle size={18} weight="fill" className="text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <WarningCircle size={18} weight="fill" className="text-rose-600 shrink-0 mt-0.5" />
            )}
            <span className="font-semibold">{feedback.message}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="opacity-70 hover:opacity-100">
            <X size={15} weight="bold" />
          </button>
        </div>
      )}

      {/* Config Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAction('save');
        }}
        className="admin-card p-6 space-y-6"
      >
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
            <FluentIcon name={FLUENT_ICONS.database} size={18} />
            MySQL Database Server
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Host *</label>
              <input
                type="text"
                required
                value={formData.host}
                onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                className="admin-input font-mono"
                placeholder="localhost"
              />
            </div>

            <div>
              <label className="admin-label">Port *</label>
              <input
                type="number"
                required
                value={formData.port}
                onChange={(e) => setFormData({ ...formData, port: e.target.value })}
                className="admin-input font-mono"
                placeholder="3306"
              />
            </div>

            <div>
              <label className="admin-label">Database Name *</label>
              <input
                type="text"
                required
                value={formData.database}
                onChange={(e) => setFormData({ ...formData, database: e.target.value })}
                className="admin-input font-mono"
                placeholder="we_learn"
              />
            </div>

            <div>
              <label className="admin-label">Database User *</label>
              <input
                type="text"
                required
                value={formData.user}
                onChange={(e) => setFormData({ ...formData, user: e.target.value })}
                className="admin-input font-mono"
                placeholder="root"
              />
            </div>

            <div className="md:col-span-2 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="admin-label mb-0">
                  Database Password {formData.hasPassword ? '(currently set)' : '(currently empty)'}
                </label>
                <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={changePassword}
                    onChange={(e) => {
                      setChangePassword(e.target.checked);
                      if (!e.target.checked) setFormData((prev) => ({ ...prev, password: '' }));
                    }}
                    className="rounded accent-[#f95738]"
                  />
                  <span>Update password</span>
                </label>
              </div>

              {changePassword ? (
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="admin-input font-mono pr-10"
                    placeholder="Enter new password (leave blank for empty password)"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeSlash size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              ) : (
                <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 font-mono">
                  {formData.hasPassword ? '•••••••••••• (kept unchanged)' : '(no password — kept unchanged)'}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
            <FluentIcon name={FLUENT_ICONS.globe} size={18} />
            Application URL
          </h3>
          <div>
            <label className="admin-label">Public App Base URL</label>
            <input
              type="url"
              value={formData.appUrl}
              onChange={(e) => setFormData({ ...formData, appUrl: e.target.value })}
              className="admin-input font-mono"
              placeholder="http://localhost:3000"
            />
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={testing || saving}
            onClick={() => handleAction('test')}
            className="admin-btn-secondary"
          >
            {testing ? <CircleNotch size={14} className="animate-spin" /> : <ArrowsClockwise size={14} weight="bold" />}
            <span>{testing ? 'Testing...' : 'Test Connection'}</span>
          </button>

          <button
            type="submit"
            disabled={saving || testing}
            className="admin-btn-primary"
          >
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving & Reconnecting...' : 'Save & Reconnect Backend'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
