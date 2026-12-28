'use client';
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  FloppyDisk,
  MagnifyingGlass,
  Plus,
  Trash,
  ArrowsClockwise,
  ArrowSquareOut,
  X,
  CheckCircle,
  WarningCircle,
  CircleNotch,
} from './AdminIcons';

function previewUrlForFrontendFile(relPath) {
  if (!relPath.startsWith('public/')) return null;
  const sub = relPath.slice('public/'.length);
  if (sub === 'index.html') return '/';
  if (sub.endsWith('.html')) return `/${sub}`;
  return `/${sub}`;
}

export default function FileEditorSection({ scope = 'frontend' }) {
  const isBackend = scope === 'backend';
  const [files, setFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [fileFilter, setFileFilter] = useState('');

  const [selectedPath, setSelectedPath] = useState(null);
  const [content, setContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [fileMeta, setFileMeta] = useState(null);
  const [backups, setBackups] = useState([]);
  const [loadingFile, setLoadingFile] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showBackups, setShowBackups] = useState(false);
  const [showReplacePanel, setShowReplacePanel] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const [showNewModal, setShowNewModal] = useState(false);
  const [newFilePath, setNewFilePath] = useState(isBackend ? 'src/lib/' : 'public/');
  const [toast, setToast] = useState(null);

  const editorRef = useRef(null);
  const gutterRef = useRef(null);

  const isDirty = selectedPath && content !== savedContent;
  const lineCount = useMemo(() => (content ? content.split('\n').length : 1), [content]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  const fetchFiles = useCallback(async () => {
    try {
      setLoadingFiles(true);
      const res = await fetch(`/api/files?scope=${scope}&mode=list`);
      const data = await res.json();
      if (data.success) {
        setFiles(data.data);
        return data.data;
      } else {
        showToast(data.error || 'Failed to load file list.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingFiles(false);
    }
    return [];
  }, [scope]);

  const openFile = useCallback(
    async (relPath, force = false) => {
      if (!force && selectedPath && content !== savedContent) {
        if (!window.confirm('You have unsaved changes. Discard them and open another file?')) {
          return;
        }
      }
      try {
        setLoadingFile(true);
        const res = await fetch(`/api/files?scope=${scope}&mode=read&path=${encodeURIComponent(relPath)}`);
        const data = await res.json();
        if (data.success) {
          setSelectedPath(data.data.path);
          setContent(data.data.content);
          setSavedContent(data.data.content);
          setFileMeta({ size: data.data.size, mtime: data.data.mtime });
          setBackups(data.data.backups || []);
        } else {
          showToast(data.error || 'Could not open file.', 'error');
        }
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoadingFile(false);
      }
    },
    [scope, selectedPath, content, savedContent]
  );

  // Reset & load default file when switching between frontend/backend scopes
  useEffect(() => {
    setSelectedPath(null);
    setContent('');
    setSavedContent('');
    setSearchResults(null);
    setFileFilter('');
    setNewFilePath(isBackend ? 'src/lib/' : 'public/');
    (async () => {
      const list = await fetchFiles();
      const preferred = isBackend ? 'src/lib/rbac.js' : 'public/index.html';
      const initial = list.find((f) => f.path === preferred) || list[0];
      if (initial) openFile(initial.path, true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope]);

  const handleSave = useCallback(async () => {
    if (!selectedPath || saving) return;
    try {
      setSaving(true);
      const res = await fetch('/api/files', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope, path: selectedPath, content }),
      });
      const data = await res.json();
      if (data.success) {
        setSavedContent(content);
        setBackups(data.backups || []);
        setFileMeta({ size: data.size, mtime: data.mtime });
        showToast(`Saved "${selectedPath}" (backup snapshot created).`);
      } else {
        showToast(data.error || 'Failed to save file.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }, [scope, selectedPath, content, saving]);

  // Ctrl+S / Cmd+S save shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        if (selectedPath) {
          e.preventDefault();
          handleSave();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave, selectedPath]);

  const handleGlobalSearch = async (e) => {
    e?.preventDefault();
    if (!findText.trim()) return;
    try {
      setSearching(true);
      const res = await fetch(`/api/files?scope=${scope}&mode=search&q=${encodeURIComponent(findText)}`);
      const data = await res.json();
      if (data.success) {
        setSearchResults(data.data);
      } else {
        showToast(data.error || 'Search failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSearching(false);
    }
  };

  const handleReplaceInCurrent = () => {
    if (!findText || !selectedPath) return;
    const parts = content.split(findText);
    const count = parts.length - 1;
    if (count === 0) {
      showToast(`"${findText}" not found in current file.`, 'error');
      return;
    }
    setContent(parts.join(replaceText));
    showToast(`Replaced ${count} occurrence(s) in editor — click Save to write to disk.`);
  };

  const handleReplaceAllFiles = async () => {
    if (!findText) return;
    if (!window.confirm(`Replace EVERY occurrence of "${findText}" with "${replaceText}" across ALL ${scope} files? Backups will be created automatically.`)) {
      return;
    }
    try {
      const res = await fetch('/api/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope, action: 'replace_all', find: findText, replace: replaceText }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        if (selectedPath && data.changedPaths?.includes(selectedPath)) {
          openFile(selectedPath, true);
        }
        setSearchResults(null);
      } else {
        showToast(data.error || 'Bulk replace failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRestoreBackup = async (backupName) => {
    if (!selectedPath) return;
    if (!window.confirm(`Restore "${selectedPath}" from ${backupName}? Current version will also be backed up.`)) return;
    try {
      const res = await fetch('/api/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope, action: 'restore', path: selectedPath, backupName }),
      });
      const data = await res.json();
      if (data.success) {
        setContent(data.content);
        setSavedContent(data.content);
        setBackups(data.backups || []);
        showToast(data.message);
      } else {
        showToast(data.error || 'Restore failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateFile = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope, action: 'create', path: newFilePath, content: '' }),
      });
      const data = await res.json();
      if (data.success) {
        setShowNewModal(false);
        await fetchFiles();
        openFile(data.path, true);
        showToast(data.message);
      } else {
        showToast(data.error || 'Create failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteFile = async () => {
    if (!selectedPath) return;
    if (!window.confirm(`Delete "${selectedPath}"? A backup copy will be kept in .admin_backups/.`)) return;
    try {
      const res = await fetch(`/api/files?scope=${scope}&path=${encodeURIComponent(selectedPath)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setSelectedPath(null);
        setContent('');
        setSavedContent('');
        fetchFiles();
      } else {
        showToast(data.error || 'Delete failed', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const jumpToLine = async (relPath, lineNum) => {
    if (relPath !== selectedPath) {
      await openFile(relPath, false);
    }
    setTimeout(() => {
      const ta = editorRef.current;
      if (!ta) return;
      const lineHeight = 20;
      ta.scrollTop = Math.max(0, (lineNum - 4) * lineHeight);
      ta.focus();
    }, 80);
  };

  const filteredFiles = files.filter((f) =>
    f.path.toLowerCase().includes(fileFilter.toLowerCase())
  );

  const previewUrl = !isBackend && selectedPath ? previewUrlForFrontendFile(selectedPath) : null;

  return (
    <div className="space-y-4">
      {toast && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm ${
            toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
          }`}
        >
          <span className="flex items-center gap-2">
            {toast.type === 'error' ? <WarningCircle size={16} weight="fill" /> : <CheckCircle size={16} weight="fill" />}
            {toast.message}
          </span>
          <button onClick={() => setToast(null)}><X size={15} weight="bold" /></button>
        </div>
      )}

      {/* Top Toolbar */}
      <div className="admin-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <FluentIcon name={isBackend ? FLUENT_ICONS.database : FLUENT_ICONS.edit} size={26} />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900">
              {isBackend ? 'Backend Code Editor (Full Control)' : 'Frontend Code Editor (Full Control)'}
            </h2>
            <p className="text-[11px] text-slate-500">
              Edit every character, semicolon, tag, CSS rule, JS module, or config — auto-backed up on every save. Shortcut: <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px]">Ctrl+S</kbd>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowReplacePanel((v) => !v)}
            className={showReplacePanel ? 'admin-btn-dark' : 'admin-btn-secondary'}
          >
            <MagnifyingGlass size={14} weight="bold" />
            <span>Find & Replace</span>
          </button>

          <button type="button" onClick={() => setShowNewModal(true)} className="admin-btn-secondary">
            <Plus size={14} weight="bold" />
            <span>New File</span>
          </button>

          {previewUrl && (
            <a href={previewUrl} target="_blank" rel="noreferrer" className="admin-btn-secondary">
              <ArrowSquareOut size={14} weight="bold" />
              <span>Preview</span>
            </a>
          )}

          <button
            type="button"
            disabled={!selectedPath || !isDirty || saving}
            onClick={handleSave}
            className="admin-btn-primary"
          >
            {saving ? <CircleNotch size={14} className="animate-spin" /> : <FloppyDisk size={14} weight="bold" />}
            <span>{saving ? 'Saving...' : isDirty ? 'Save Changes *' : 'Saved'}</span>
          </button>
        </div>
      </div>

      {/* Find & Replace Drawer */}
      {showReplacePanel && (
        <div className="admin-card p-4 space-y-3 bg-slate-50/80">
          <form onSubmit={handleGlobalSearch} className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder="Find text, color, phone, class, or ; across files..."
              className="admin-input md:col-span-4 font-mono"
            />
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replace with..."
              className="admin-input md:col-span-4 font-mono"
            />
            <div className="md:col-span-4 flex flex-wrap gap-2">
              <button type="submit" disabled={searching} className="admin-btn-dark flex-1">
                {searching ? <CircleNotch size={13} className="animate-spin" /> : <MagnifyingGlass size={13} weight="bold" />}
                <span>Search All</span>
              </button>
              <button type="button" onClick={handleReplaceInCurrent} className="admin-btn-secondary">
                Replace File
              </button>
              <button
                type="button"
                onClick={handleReplaceAllFiles}
                className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
              >
                Replace All
              </button>
            </div>
          </form>

          {searchResults !== null && (
            <div className="max-h-48 overflow-y-auto bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
              <div className="px-3 py-2 bg-slate-50 text-[11px] font-bold text-slate-600 flex items-center justify-between sticky top-0">
                <span>{searchResults.length} match(es) found in {scope}</span>
                <button type="button" onClick={() => setSearchResults(null)} className="text-slate-400 hover:text-slate-700">
                  <X size={13} weight="bold" />
                </button>
              </div>
              {searchResults.length === 0 ? (
                <div className="p-3 text-xs text-slate-400">No matches found.</div>
              ) : (
                searchResults.map((h, i) => (
                  <button
                    key={`${h.path}-${h.line}-${i}`}
                    type="button"
                    onClick={() => jumpToLine(h.path, h.line)}
                    className="w-full text-left px-3 py-2 hover:bg-orange-50 flex items-start gap-2.5 text-xs transition-colors"
                  >
                    <span className="font-mono text-[10px] font-bold text-[#f95738] bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded shrink-0">
                      {h.path}:{h.line}
                    </span>
                    <span className="font-mono text-[11px] text-slate-600 truncate">{h.preview}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Main Split IDE Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[620px]">
        {/* File Tree Sidebar */}
        <div className="lg:col-span-3 admin-card overflow-hidden flex flex-col max-h-[680px]">
          <div className="p-3 border-b border-slate-100 flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={fileFilter}
                onChange={(e) => setFileFilter(e.target.value)}
                placeholder="Filter files..."
                className="w-full pl-8 pr-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] outline-none focus:border-[#f95738]"
              />
              <MagnifyingGlass size={13} className="text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>
            <button
              type="button"
              onClick={fetchFiles}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100"
              title="Refresh file list"
            >
              <ArrowsClockwise size={14} weight="bold" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {loadingFiles ? (
              <div className="p-6 text-center text-xs text-slate-400">
                <CircleNotch size={16} className="animate-spin inline mr-1.5" />
                Scanning files...
              </div>
            ) : filteredFiles.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">No files found.</div>
            ) : (
              filteredFiles.map((f) => {
                const active = selectedPath === f.path;
                return (
                  <button
                    key={f.path}
                    type="button"
                    onClick={() => openFile(f.path)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-[11px] transition-colors flex flex-col ${
                      active
                        ? isBackend
                          ? 'bg-indigo-600 text-white font-semibold'
                          : 'bg-[#f95738] text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    title={f.path}
                  >
                    <span className="truncate font-mono">{f.name}</span>
                    <span className={`truncate text-[9px] font-mono ${active ? 'text-white/75' : 'text-slate-400'}`}>
                      {f.dir === '.' ? '/' : f.dir} • {(f.size / 1024).toFixed(1)}KB
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Code Editor Pane */}
        <div className="lg:col-span-9 admin-card overflow-hidden flex flex-col min-h-[620px] max-h-[680px]">
          {/* Editor Header */}
          <div className="px-4 py-2.5 bg-[#0a1128] text-white flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono font-bold truncate text-slate-100">
                {selectedPath || 'Select a file to edit'}
              </span>
              {isDirty && (
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold">
                  Unsaved
                </span>
              )}
              {fileMeta && (
                <span className="hidden sm:inline text-[10px] text-slate-400 font-mono">
                  {lineCount} lines • {(fileMeta.size / 1024).toFixed(1)} KB
                </span>
              )}
            </div>

            {selectedPath && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowBackups((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold transition-colors"
                >
                  Backups ({backups.length})
                </button>
                <button
                  type="button"
                  onClick={handleDeleteFile}
                  className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 transition-colors"
                  title="Delete file (backup kept)"
                >
                  <Trash size={14} weight="bold" />
                </button>
              </div>
            )}
          </div>

          {/* Backups Drawer */}
          {showBackups && selectedPath && (
            <div className="bg-amber-50/70 border-b border-amber-200 px-4 py-3 max-h-40 overflow-y-auto">
              <div className="text-[11px] font-bold text-amber-900 mb-2">
                Automatic Snapshots for <code className="font-mono">{selectedPath}</code>
              </div>
              {backups.length === 0 ? (
                <div className="text-[11px] text-amber-700">No backups yet. A snapshot is saved automatically every time you click Save.</div>
              ) : (
                <div className="space-y-1">
                  {backups.map((b) => (
                    <div key={b.name} className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-amber-200/70 text-[11px]">
                      <span className="font-mono text-slate-700">
                        {new Date(b.createdAt).toLocaleString()} • {(b.size / 1024).toFixed(1)}KB
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRestoreBackup(b.name)}
                        className="text-amber-700 hover:text-amber-900 font-bold hover:underline"
                      >
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Code Textarea with Line Gutter */}
          {loadingFile ? (
            <div className="flex-1 flex items-center justify-center bg-[#0f172a] text-slate-400 text-xs">
              <CircleNotch size={20} className="animate-spin mr-2 text-[#f95738]" />
              Opening file...
            </div>
          ) : !selectedPath ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-[#0f172a] text-slate-400 text-xs gap-2">
              <FluentIcon name={FLUENT_ICONS.edit} size={36} />
              <span>Pick any file on the left to inspect or edit every line.</span>
            </div>
          ) : (
            <div className="flex-1 flex overflow-hidden bg-[#0f172a]">
              <div
                ref={gutterRef}
                className="w-12 shrink-0 bg-[#0b1222] text-slate-500 font-mono text-[12px] leading-[20px] py-3 pr-2 text-right select-none overflow-hidden border-r border-slate-800"
                aria-hidden="true"
              >
                {Array.from({ length: Math.min(lineCount, 6000) }, (_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <textarea
                ref={editorRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onScroll={(e) => {
                  if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
                }}
                spellCheck={false}
                className="flex-1 w-full bg-[#0f172a] text-slate-100 font-mono text-[12px] leading-[20px] p-3 outline-none resize-none overflow-auto whitespace-pre"
              />
            </div>
          )}
        </div>
      </div>

      {/* New File Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 bg-[#0a1128] text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">Create New {isBackend ? 'Backend' : 'Frontend'} File</h3>
              <button type="button" onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} weight="bold" />
              </button>
            </div>
            <form onSubmit={handleCreateFile} className="p-5 space-y-4">
              <div>
                <label className="admin-label">Relative Path</label>
                <input
                  type="text"
                  required
                  value={newFilePath}
                  onChange={(e) => setNewFilePath(e.target.value)}
                  className="admin-input font-mono"
                  placeholder={isBackend ? 'src/lib/helper.js' : 'public/custom-page.html'}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowNewModal(false)} className="admin-btn-secondary">Cancel</button>
                <button type="submit" className="admin-btn-primary">Create File</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
