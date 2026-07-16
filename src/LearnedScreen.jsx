import { useState, useEffect, useMemo } from 'react';

const API = 'http://localhost:5000/api/studylogs';
const SUBJECTS = ['Tamil', 'Maths', 'GS (General Studies)', 'Science'];

const fmt = (iso) => (iso ? new Date(iso).toLocaleString() : '—');
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString() : '—');

export default function LearnedScreen({ onBack }) {
  const [logs, setLogs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterFrom, setFilterFrom]       = useState('');
  const [filterTo, setFilterTo]           = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch(API)
      .then((r) => r.json())
      .then((data) => setLogs(data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return logs.filter((log) => {
      const matchSearch =
        !q ||
        log.subject?.toLowerCase().includes(q) ||
        log.subcategory?.toLowerCase().includes(q) ||
        log.remarks?.toLowerCase().includes(q) ||
        log.timeLog?.toLowerCase().includes(q);

      const matchSubject = !filterSubject || log.subject === filterSubject;

      const logDate = new Date(log.currentDateTime);
      const matchFrom = !filterFrom || logDate >= new Date(filterFrom);
      const matchTo   = !filterTo   || logDate <= new Date(filterTo + 'T23:59:59');

      return matchSearch && matchSubject && matchFrom && matchTo;
    });
  }, [logs, search, filterSubject, filterFrom, filterTo]);

  const totalHours = filtered.reduce((sum, l) => sum + (l.hoursSpent || 0), 0);

  const clearFilters = () => {
    setSearch(''); setFilterSubject(''); setFilterFrom(''); setFilterTo('');
  };

  return (
    <div style={s.page}>
      {/* ── Top Bar ── */}
      <div style={s.topBar}>
        <button onClick={onBack} style={s.btnBack}>← Back</button>
        <h2 style={s.title}>📖 Learned — All Study Logs</h2>
        <span style={s.countBadge}>{filtered.length} record{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* ── Search + Filters ── */}
      <div style={s.filterBar}>
        {/* Search */}
        <div style={s.searchWrap}>
          <span style={s.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="Search subject, subcategory, remarks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={s.searchInput}
          />
          {search && (
            <button onClick={() => setSearch('')} style={s.clearX}>✕</button>
          )}
        </div>

        {/* Subject filter */}
        <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} style={s.filterSelect}>
          <option value="">All Subjects</option>
          {SUBJECTS.map((sub) => <option key={sub}>{sub}</option>)}
        </select>

        {/* Date range */}
        <div style={s.dateRange}>
          <input type="date" value={filterFrom} onChange={(e) => setFilterFrom(e.target.value)} style={s.dateInput} title="From date" />
          <span style={{ color: 'var(--text)', fontSize: 13 }}>to</span>
          <input type="date" value={filterTo} onChange={(e) => setFilterTo(e.target.value)} style={s.dateInput} title="To date" />
        </div>

        {(search || filterSubject || filterFrom || filterTo) && (
          <button onClick={clearFilters} style={s.btnClear}>✕ Clear</button>
        )}
      </div>

      {/* ── Summary Strip ── */}
      <div style={s.summaryStrip}>
        {SUBJECTS.map((sub) => {
          const count = filtered.filter((l) => l.subject === sub).length;
          const hrs   = filtered.filter((l) => l.subject === sub).reduce((a, l) => a + (l.hoursSpent || 0), 0);
          return (
            <div key={sub} style={s.summaryCard}>
              <span style={s.summarySubject}>{sub}</span>
              <span style={s.summaryCount}>{count} log{count !== 1 ? 's' : ''}</span>
              <span style={s.summaryHrs}>{hrs.toFixed(1)} hrs</span>
            </div>
          );
        })}
        <div style={{ ...s.summaryCard, background: 'var(--accent)', color: '#fff' }}>
          <span style={{ fontWeight: 700, fontSize: 13 }}>Total</span>
          <span style={{ fontWeight: 700, fontSize: 18 }}>{totalHours.toFixed(1)}</span>
          <span style={{ fontSize: 12 }}>hours</span>
        </div>
      </div>

      {/* ── Table ── */}
      {loading ? (
        <p style={s.msg}>Loading…</p>
      ) : filtered.length === 0 ? (
        <p style={s.msg}>No records found. Try adjusting your search or filters.</p>
      ) : (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                {['#', 'Logged At', 'Manual DT', 'Subject', 'Subcategory', 'Time Log', 'Hrs', 'Remarks', '👁️'].map((h) => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, i) => (
                <tr key={log._id} style={i % 2 === 0 ? s.trEven : s.trOdd}>
                  <td style={s.td}>{i + 1}</td>
                  <td style={s.td}>{fmt(log.currentDateTime)}</td>
                  <td style={s.td}>{fmt(log.manualDateTime)}</td>
                  <td style={s.td}>
                    <span style={{ ...s.subjectPill, background: subjectColor(log.subject) }}>
                      {log.subject}
                    </span>
                  </td>
                  <td style={s.td}>{log.subcategory}</td>
                  <td style={s.td}>{log.timeLog}</td>
                  <td style={{ ...s.td, textAlign: 'center', fontWeight: 700 }}>{log.hoursSpent}</td>
                  <td style={{ ...s.td, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {log.remarks || '—'}
                  </td>
                  <td style={s.td}>
                    <button onClick={() => setSelected(log)} style={s.btnView} title="View Details">👁️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Detail Modal ── */}
      {selected && (
        <div style={s.overlay} onClick={() => setSelected(null)}>
          <div style={s.modal} onClick={(e) => e.stopPropagation()}>
            <div style={s.modalHeader}>
              <h3 style={{ margin: 0, color: 'var(--text-h)' }}>📋 Log Details</h3>
              <button onClick={() => setSelected(null)} style={s.modalClose}>✕</button>
            </div>
            <div style={s.detailGrid}>
              {[
                ['Logged At',    fmt(selected.currentDateTime)],
                ['Manual DT',   fmt(selected.manualDateTime)],
                ['Subject',     selected.subject],
                ['Subcategory', selected.subcategory],
                ['Time Log',    selected.timeLog],
                ['Hours Spent', `${selected.hoursSpent} hrs`],
                ['Remarks',     selected.remarks || '—'],
                ['Saved On',    fmtDate(selected.createdAt)],
              ].map(([label, value]) => (
                <div key={label} style={s.detailRow}>
                  <span style={s.detailLabel}>{label}</span>
                  <span style={s.detailValue}>{value}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setSelected(null)} style={{ ...s.btnBack, marginTop: 20, width: '100%', justifyContent: 'center', display: 'flex' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const subjectColor = (sub) => ({
  Tamil:                'rgba(239,68,68,0.15)',
  Maths:                'rgba(59,130,246,0.15)',
  'GS (General Studies)': 'rgba(34,197,94,0.15)',
  Science:              'rgba(168,85,247,0.15)',
}[sub] || 'var(--code-bg)');

const s = {
  page:          { minHeight: '100vh', background: 'var(--bg)', padding: '0 0 60px' },
  topBar:        { display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', padding: '20px 28px', borderBottom: '1px solid var(--border)', background: 'var(--code-bg)' },
  btnBack:       { padding: '8px 18px', borderRadius: 7, background: 'var(--bg)', color: 'var(--text-h)', border: '1px solid var(--border)', cursor: 'pointer', fontWeight: 600, fontSize: 14 },
  title:         { margin: 0, color: 'var(--text-h)', fontSize: 22, fontWeight: 700, flex: 1 },
  countBadge:    { background: 'var(--accent)', color: '#fff', borderRadius: 20, padding: '4px 14px', fontSize: 13, fontWeight: 700 },
  filterBar:     { display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', padding: '18px 28px', borderBottom: '1px solid var(--border)' },
  searchWrap:    { position: 'relative', display: 'flex', alignItems: 'center', flex: '1 1 240px', minWidth: 200 },
  searchIcon:    { position: 'absolute', left: 10, fontSize: 14, pointerEvents: 'none' },
  searchInput:   { width: '100%', padding: '9px 36px 9px 32px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-h)', fontSize: 14, outline: 'none', boxSizing: 'border-box' },
  clearX:        { position: 'absolute', right: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)', fontSize: 13 },
  filterSelect:  { padding: '9px 12px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-h)', fontSize: 14, outline: 'none', flex: '0 1 180px' },
  dateRange:     { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  dateInput:     { padding: '8px 10px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-h)', fontSize: 13, outline: 'none' },
  btnClear:      { padding: '8px 16px', borderRadius: 7, background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer', fontWeight: 600, fontSize: 13 },
  summaryStrip:  { display: 'flex', gap: 12, flexWrap: 'wrap', padding: '16px 28px', borderBottom: '1px solid var(--border)' },
  summaryCard:   { flex: '1 1 130px', background: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center' },
  summarySubject:{ fontSize: 12, fontWeight: 700, color: 'var(--text)', textAlign: 'center' },
  summaryCount:  { fontSize: 18, fontWeight: 700, color: 'var(--text-h)' },
  summaryHrs:    { fontSize: 12, color: 'var(--text)' },
  msg:           { padding: '40px 28px', color: 'var(--text)', textAlign: 'center' },
  tableWrap:     { overflowX: 'auto', margin: '20px 28px', borderRadius: 10, border: '1px solid var(--border)' },
  table:         { width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 750 },
  thead:         { background: 'var(--accent)', color: '#fff' },
  th:            { padding: '12px 14px', textAlign: 'left', fontWeight: 600, whiteSpace: 'nowrap' },
  td:            { padding: '11px 14px', color: 'var(--text-h)', verticalAlign: 'middle' },
  trEven:        { background: 'var(--bg)' },
  trOdd:         { background: 'var(--code-bg)' },
  subjectPill:   { padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, color: 'var(--text-h)', whiteSpace: 'nowrap' },
  btnView:       { padding: '5px 10px', borderRadius: 6, background: 'var(--accent-bg)', color: 'var(--accent)', border: '1px solid var(--accent-border)', cursor: 'pointer', fontWeight: 600, fontSize: 16, lineHeight: 1 },
  overlay:       { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 },
  modal:         { background: 'var(--bg)', borderRadius: 14, padding: 28, width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.25)', border: '1px solid var(--border)' },
  modalHeader:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalClose:    { background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: 'var(--text)', lineHeight: 1 },
  detailGrid:    { display: 'flex', flexDirection: 'column', gap: 8 },
  detailRow:     { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: '9px 12px', background: 'var(--code-bg)', borderRadius: 7, border: '1px solid var(--border)' },
  detailLabel:   { fontSize: 12, fontWeight: 600, color: 'var(--text)', minWidth: 100 },
  detailValue:   { fontSize: 13, fontWeight: 600, color: 'var(--text-h)', textAlign: 'right', wordBreak: 'break-word' },
};
