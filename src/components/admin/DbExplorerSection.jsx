'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
  FluentIcon,
  FLUENT_ICONS,
  Plus,
  MagnifyingGlass,
  PencilSimple,
  Trash,
  ArrowsClockwise,
  FloppyDisk,
  X,
  CircleNotch,
  CheckCircle,
  WarningCircle,
} from './AdminIcons';

const TABLE_ICONS = {
  courses: FLUENT_ICONS.courses,
  students: FLUENT_ICONS.students,
  bootcamps: FLUENT_ICONS.bootcamps,
  about_info: FLUENT_ICONS.about,
  admin_users: FLUENT_ICONS.users,
  admin_audit_logs: FLUENT_ICONS.audit,
};

export default function DbExplorerSection() {
  const [tables, setTables] = useState([]);
  const [activeTable, setActiveTable] = useState(null);
  const [tableData, setTableData] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [saving, setSaving] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchTables = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/db/query');
      const data = await res.json();
      if (data.success) {
        setTables(data.tables);
        if (!activeTable && data.tables.length > 0) {
          setActiveTable(data.tables[0].name);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [activeTable]);

  const fetchRows = useCallback(async (name, q = search) => {
    if (!name) return;
    const params = new URLSearchParams({ table: name, limit: '100' });
    if (q) params.append('search', q);
    const res = await fetch(`/api/db/query?${params.toString()}`);
    const data = await res.json();
    if (data.success) setTableData(data);
  }, [search]);

  useEffect(() => {
    fetchTables();
  }, [fetchTables]);

  useEffect(() => {
    if (activeTable) fetchRows(activeTable, search);
  }, [activeTable, search, fetchRows]);

  const editableColumns = (tableData?.columns || []).filter(
    (c) =>
      c.field !== tableData?.primaryKey &&
      c.field !== 'created_at' &&
      c.field !== 'updated_at' &&
      c.extra !== 'auto_increment'
  );

  const openCreate = () => {
    setEditingRow(null);
    const blank = {};
    editableColumns.forEach((c) => {
      blank[c.field] = '';
    });
    setFormValues(blank);
    setShowModal(true);
  };

  const openEdit = (row) => {
    setEditingRow(row);
    const initial = {};
    editableColumns.forEach((c) => {
      initial[c.field] = row[c.field] === null || row[c.field] === undefined ? '' : String(row[c.field]);
    });
    setFormValues(initial);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const pk = tableData.primaryKey;
      const res = await fetch('/api/db/query', {
        method: editingRow ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          editingRow
            ? { table: activeTable, id: editingRow[pk], values: formValues }
            : { table: activeTable, values: formValues }
        ),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setShowModal(false);
        fetchTables();
        fetchRows(activeTable, search);
      } else {
        showToast(data.error || 'Could not save record.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row) => {
    const pk = tableData.primaryKey;
    const id = row[pk];
    if (!window.confirm(`Delete record #${id} from "${activeTable}"?`)) return;
    const res = await fetch(`/api/db/query?table=${encodeURIComponent(activeTable)}&id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message);
      fetchTables();
      fetchRows(activeTable, search);
    } else {
      showToast(data.error || 'Delete failed.', 'error');
    }
  };

  const niceLabel = (name) =>
    name.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());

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
      <div className="admin-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
            <FluentIcon name={FLUENT_ICONS.database} size={26} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Visual Database Manager</h2>
            <p className="text-xs text-slate-500">
              Browse, search, add, edit, and delete records across every MySQL table — 100% visual, no SQL needed.
            </p>
          </div>
        </div>
        <button type="button" onClick={fetchTables} className="admin-btn-secondary">
          <ArrowsClockwise size={14} weight="bold" />
          <span>Refresh Tables</span>
        </button>
      </div>

      {/* Table Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {loading ? (
          <div className="col-span-full admin-card p-6 text-center text-xs text-slate-400">
            <CircleNotch size={16} className="animate-spin inline mr-2" />
            Loading tables...
          </div>
        ) : (
          tables.map((t) => {
            const active = activeTable === t.name;
            return (
              <button
                key={t.name}
                type="button"
                onClick={() => {
                  setActiveTable(t.name);
                  setSearch('');
                }}
                className={`admin-card p-3.5 text-left transition-all ${
                  active ? 'ring-2 ring-indigo-600 border-indigo-600 bg-indigo-50/40' : 'hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <FluentIcon name={TABLE_ICONS[t.name] || FLUENT_ICONS.database} size={22} />
                  <span className="text-lg font-extrabold text-slate-900">{t.rows}</span>
                </div>
                <div className="text-[11px] font-bold text-slate-800 truncate">{niceLabel(t.name)}</div>
              </button>
            );
          })
        )}
      </div>

      {/* Records Panel */}
      {tableData && (
        <div className="admin-card overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-1">
              <div className="relative flex-1 max-w-sm">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search inside ${niceLabel(activeTable)}...`}
                  className="admin-input pl-9"
                />
                <MagnifyingGlass size={14} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              <span className="text-[11px] text-slate-500 font-semibold hidden md:inline">
                {tableData.rows.length} of {tableData.total} records
              </span>
            </div>

            <button type="button" onClick={openCreate} className="admin-btn-primary">
              <Plus size={14} weight="bold" />
              <span>Add Record</span>
            </button>
          </div>

          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                <tr>
                  {tableData.columns.map((c) => (
                    <th key={c.field} className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                      {niceLabel(c.field)}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 text-right sticky right-0 bg-slate-50">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tableData.rows.length === 0 ? (
                  <tr>
                    <td colSpan={tableData.columns.length + 1} className="py-10 text-center text-slate-400">
                      No matching records found.
                    </td>
                  </tr>
                ) : (
                  tableData.rows.map((row, idx) => (
                    <tr key={row[tableData.primaryKey] ?? idx} className="hover:bg-slate-50/70 transition-colors">
                      {tableData.columns.map((c) => (
                        <td key={c.field} className="px-4 py-2.5 text-slate-700 max-w-[220px] truncate" title={String(row[c.field] ?? '')}>
                          {row[c.field] === null || row[c.field] === undefined ? (
                            <span className="text-slate-300">—</span>
                          ) : (
                            String(row[c.field])
                          )}
                        </td>
                      ))}
                      <td className="px-4 py-2.5 text-right whitespace-nowrap sticky right-0 bg-white">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(row)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200"
                            title="Edit record"
                          >
                            <PencilSimple size={13} weight="bold" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(row)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200"
                            title="Delete record"
                          >
                            <Trash size={13} weight="bold" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Visual Add / Edit Record Modal */}
      {showModal && tableData && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[88vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#0a1128] text-white flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2.5">
                <FluentIcon name={TABLE_ICONS[activeTable] || FLUENT_ICONS.database} size={22} />
                <h3 className="text-sm font-bold">
                  {editingRow
                    ? `Edit ${niceLabel(activeTable)} #${editingRow[tableData.primaryKey]}`
                    : `Add Record to ${niceLabel(activeTable)}`}
                </h3>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1">
                <X size={18} weight="bold" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {editableColumns.map((col) => {
                  const isLong = col.type.includes('text') || col.field.includes('description') || col.field.includes('content') || col.field.includes('topics') || col.field.includes('summary');
                  const isNum = col.type.includes('int') || col.type.includes('decimal');
                  return (
                    <div key={col.field} className={isLong ? 'sm:col-span-2' : ''}>
                      <label className="admin-label">{niceLabel(col.field)}</label>
                      {isLong ? (
                        <textarea
                          rows={3}
                          value={formValues[col.field] ?? ''}
                          onChange={(e) => setFormValues({ ...formValues, [col.field]: e.target.value })}
                          className="admin-input"
                        />
                      ) : (
                        <input
                          type={isNum ? 'number' : 'text'}
                          step={col.type.includes('decimal') ? '0.01' : undefined}
                          value={formValues[col.field] ?? ''}
                          onChange={(e) => setFormValues({ ...formValues, [col.field]: e.target.value })}
                          className="admin-input"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="admin-btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="admin-btn-primary">
                  <FloppyDisk size={14} weight="bold" />
                  <span>{saving ? 'Saving...' : 'Save Record'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
