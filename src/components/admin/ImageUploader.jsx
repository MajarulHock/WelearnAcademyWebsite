'use client';
import React, { useState } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  CloudArrowUp,
  LinkSimple,
  CircleNotch,
} from './AdminIcons';

export default function ImageUploader({
  value,
  onChange,
  recommendedSize = '1400 × 968 px',
  label = 'Course Image / Banner',
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('upload');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP, GIF).');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        onChange(data.url);
      } else {
        setError(data.error || 'Failed to upload image.');
      }
    } catch (err) {
      setError('Upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="admin-label mb-0">{label}</label>
        <div className="flex items-center gap-2 text-[11px]">
          <span className="text-slate-400">
            Rec: <strong className="text-slate-600">{recommendedSize}</strong>
          </span>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => setMode(mode === 'upload' ? 'url' : 'upload')}
            className="text-[#f95738] hover:underline inline-flex items-center gap-1 font-semibold"
          >
            {mode === 'upload' ? <LinkSimple size={13} weight="bold" /> : <CloudArrowUp size={13} weight="bold" />}
            <span>{mode === 'upload' ? 'Use URL' : 'Upload File'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="text-[11px] text-rose-700 font-medium bg-rose-50 p-2.5 rounded-xl border border-rose-200">
          {error}
        </div>
      )}

      {mode === 'upload' ? (
        <label className="cursor-pointer border-2 border-dashed border-slate-200 hover:border-[#f95738] bg-slate-50 hover:bg-orange-50/40 p-4 rounded-xl flex items-center justify-center gap-2.5 transition-colors">
          {uploading ? (
            <CircleNotch size={18} className="text-[#f95738] animate-spin" />
          ) : (
            <FluentIcon name={FLUENT_ICONS.upload} size={22} />
          )}
          <span className="text-xs text-slate-600 font-semibold">
            {uploading ? 'Uploading image...' : 'Click to upload PNG, JPG, or WEBP'}
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      ) : (
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/hero_banner2.png or https://..."
          className="admin-input"
        />
      )}

      {value && (
        <div className="relative mt-2 rounded-xl border border-slate-200 bg-slate-900 overflow-hidden max-h-36 flex items-center justify-center">
          <img
            src={value}
            alt="Preview"
            className="w-full h-32 object-contain bg-slate-950"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="absolute top-2 right-2 bg-slate-950/75 text-white text-[10px] px-2 py-0.5 rounded-md backdrop-blur font-mono">
            {value.length > 38 ? `${value.slice(0, 38)}...` : value}
          </div>
        </div>
      )}
    </div>
  );
}
