import { useState, useEffect, useMemo } from 'react';

const API = 'http://localhost:5000/api/marks';

const grade = (pct) => {
  if (pct >= 90) return { label: 'A+', color: '#22c55e' };
  if (pct >= 75) return { label: 'A',  color: '#3b82f6' };
  if (pct >= 60) return { label: 'B',  color: '#f59e0b' };
  if (pct >= 40) return { label: 'C',  color: '#f97316' };
  return              { label: 'D',  color: '#ef4444' };
};

const fmt = (iso) => (iso ? new Date(iso).toLocaleString() : '—');

export default function MarksScreen({ onBack }) {
  const [marks, setMarks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [filterType, setFilterType] = useState('');
  const [selected, setSelected]     = useState(null);

  useEffect(() => {
    fetch(API).then((r) => r.json()).then(setMarks).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return marks.filter((m) => {
      const matchSearch = !q ||
        m.testName?.toLowerCase().includes(q) ||
        m.testType?.toLowerCase().includes(q) ||
        m.remarks?.toLowerCase().includes(q);
      return matchSearch && (!filterType || m.testType === filterType);
    });
  }, [marks, search, filterType]);

  const handleDelete = async (id) => {
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    setMarks((prev) => prev.filter((m) => m._id !== id));
    if (selected?._id === id) setSelected(null);
  };

  const avg = (arr) => arr.length
    ? (arr.reduce((s, m) => s + (m.mark / (m.totalQuestions * 1.5)) * 100, 0) / arr.length).toFixed(1)
    : '—';

  const bestTests = filtered.filter((m) => m.testType === 'Best Test');
  const myTests   = filtered.filter((m) => m.testType === 'My Test (W)');

  return (
    <div style={s.page}>

      {/* Top Bar */}
      <div style={s.topBar}>
        <button onClick={onBack} style={s.btnBack}>← Back</button>
        <h2 style={s.title}>📊 All Marks</h2>
        <span style={s.countBadge}>{filtered.length} record{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Summary Cards */}
      <div style={s.summaryRow}>
        {[
          { label: 'Best Test',     count: bestTests.length, avg: avg(bestTests), color: '#3b82f6' },
          { label: 'My Test (W)',   count: myTests.length,   avg: avg(myTests),   color: '#7c3aed' },
          { label: 'Total Entries', count: filtered.length,  avg: avg(filtered),  color: '#0ea5e9' },
        ].map((c) => (
          <div key={c.label} style={{ ...s.summaryCard, borderTop: `3px solid ${c.color}` }}>
            <span style={s.summaryLabel}>{c.label}</span>
            <span style={{ ...s.summaryCount, color: c.color }}>{c.count}</span>
            <span style={s.summaryAvg}>Avg {c.avg}{c.avg !== '—' ? '%' : ''}</span>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div style={s.filterBar}>
        <div style={s.searchWrap}>
          <span style={s.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="Search test name, type, remarks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={s.searchInput}
          />
          {search && <button onClick={() => setSearch('')} style={s.clearX}>✕</button>}
        </div>
        <div style={s.filterTabs}>
          {['', 'Best Test', 'My Test (W)'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              style={{
                ...s.tab,
                background: filterType === t ? 'var(--accent)' : 'var(--bg)',
                color:      filterType === t ? '#fff' : 'var(--text-h)',
                border:     `1px solid ${filterType === t ? 'var(--accent)' : 'var(--border)'}`,
              }}
            >
              {t || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <p style={s.msg}>Loading…</p>
      ) : filtered.length === 0 ? (
        <p style={s.msg}>No records found.</p>
      ) : (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                {['#', 'Test Type', 'Test Name', 'Total Q', 'Correct', 'Mark (×1.5)', 'Percentage', 'Grade', 'Date', '👁️'].map((h) => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((m, i) => {
                const maxMark = m.totalQuestions * 1.5;
                const pct = ((m.mark / maxMark) * 100).toFixed(1);
                const g   = grade(Number(pct));
                return (
                  <tr key={m._id} style={i % 2 === 0 ? s.trEven : s.trOdd}>
                    <td style={s.td}>{i + 1}</td>
                    <td style={s.td}>
                      <span style={{ ...s.typePill, background: m.testType === 'Best Test' ? 'rgba(59,130,246,0.15)' : 'rgba(124,58,237,0.15)', color: m.testType === 'Best Test' ? '#3b82f6' : '#7c3aed' }}>
                        {m.testType}
                      </span>
                    </td>
                    <td style={s.td}>{m.testName}</td>
                    <td style={{ ...s.td, textAlign: 'center' }}>{m.totalQuestions}</td>
                    <td style={{ ...s.td, textAlign: 'center', fontWeight: 700 }}>{m.correctAnswers ?? '—'}</td>
                    <td style={{ ...s.td, textAlign: 'center', fontWeight: 700, color: g.color }}>{m.mark}</td>
                    <td style={{ ...s.td, textAlign: 'center' }}>
                      <div style={s.pctWrap}>
                        <span style={{ color: g.color, fontWeight: 700 }}>{pct}%</span>
                        <div style={s.miniBarWrap}>
                          <div style={{ ...s.miniBarFill, width: `${pct}%`, background: g.color }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ ...s.td, textAlign: 'center' }}>
                      <span style={{ ...s.gradeBadge, background: g.color }}>{g.label}</span>
                    </td>
                    <td style={s.td}>{new Date(m.date || m.createdAt).toLocaleDateString()}</td>
                    <td style={s.td}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => setSelected(m)} style={s.btnView} title="View Details">👁️</button>
                        <button onClick={() => handleDelete(m._id)} style={s.btnDel}>✕</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (() => {
        const maxMark = selected.totalQuestions * 1.5;
        const pct = ((selected.mark / maxMark) * 100).toFixed(1);
        const g   = grade(Number(pct));
        return (
          <div style={s.overlay} onClick={() => setSelected(null)}>
            <div style={s.modal} onClick={(e) => e.stopPropagation()}>
              <div style={s.modalHeader}>
                <h3 style={{ margin: 0, color: 'var(--text-h)' }}>📋 Mark Details</h3>
                <button onClick={() => setSelected(null)} style={s.modalClose}>✕</button>
              </div>
              <div style={{ ...s.gradeHighlight, background: g.color }}>
                <span style={s.gradeLabel}>{g.label}</span>
                <span style={s.gradePct}>{pct}%</span>
              </div>
              <div style={s.detailGrid}>
                {[
                  ['Test Type',        selected.testType],
                  ['Test Name',        selected.testName],
                  ['Total Questions',  selected.totalQuestions],
                  ['Correct Answers',  selected.correctAnswers ?? '—'],
                  ['Calculated Mark',  `${selected.mark} / ${maxMark} (correct × 1.5)`],
                  ['Percentage',       `${pct}%`],
                  ['Grade',            g.label],
                  ['Date',             fmt(selected.date || selected.createdAt)],
                  ['Remarks',          selected.remarks || '—'],
                ].map(([label, value]) => (
                  <div key={label} style={s.detailRow}>
                    <span style={s.detailLabel}>{label}</span>
                    <span style={s.detailValue}>{value}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => setSelected(null)} style={{ ...s.btnBack, marginTop: 20, width: '100%', display: 'flex', justifyContent: 'center' }}>
                Close
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

const s = {
  page:           { minHeight: '100vh', background: 'var(--bg)', paddingBottom: 60 },
  topBar:         { display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', padding: '20px 28px', borderBottom: '1px solid var(--border)', background: 'var(--code-bg)' },
  btnBack:        { padding: '8px 18px', borderRadius: 7, background: 'var(--bg)', color: 'var(--text-h)', border: '1px solid var(--border)', cursor: 'pointer', fontWeight: 600, fontSize: 14 },
  title:          { margin: 0, color: 'var(--text-h)', fontSize: 22, fontWeight: 700, flex: 1 },
  countBadge:     { background: 'var(--accent)', color: '#fff', borderRadius: 20, padding: '4px 14px', fontSize: 13, fontWeight: 700 },
  summaryRow:     { display: 'flex', gap: 16, flexWrap: 'wrap', padding: '20px 28px', borderBottom: '1px solid var(--border)' },
  summaryCard:    { flex: '1 1 160px', background: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: 10, padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 4 },
  summaryLabel:   { fontSize: 12, fontWeight: 600, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryCount:   { fontSize: 28, fontWeight: 800, lineHeight: 1 },
  summaryAvg:     { fontSize: 12, color: 'var(--text)' },
  filterBar:      { display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', padding: '16px 28px', borderBottom: '1px solid var(--border)' },
  searchWrap:     { position: 'relative', display: 'flex', alignItems: 'center', flex: '1 1 240px' },
  searchIcon:     { position: 'absolute', left: 10, fontSize: 14, pointerEvents: 'none' },
  searchInput:    { width: '100%', padding: '9px 36px 9px 32px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-h)', fontSize: 14, outline: 'none', boxSizing: 'border-box' },
  clearX:         { position: 'absolute', right: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)', fontSize: 13 },
  filterTabs:     { display: 'flex', gap: 8, flexWrap: 'wrap' },
  tab:            { padding: '7px 16px', borderRadius: 20, cursor: 'pointer', fontWeight: 600, fontSize: 13, transition: 'all 0.15s' },
  msg:            { padding: '40px 28px', color: 'var(--text)', textAlign: 'center' },
  tableWrap:      { overflowX: 'auto', margin: '20px 28px', borderRadius: 10, border: '1px solid var(--border)' },
  table:          { width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 860 },
  thead:          { background: 'var(--accent)', color: '#fff' },
  th:             { padding: '12px 14px', textAlign: 'left', fontWeight: 600, whiteSpace: 'nowrap' },
  td:             { padding: '11px 14px', color: 'var(--text-h)', verticalAlign: 'middle' },
  trEven:         { background: 'var(--bg)' },
  trOdd:          { background: 'var(--code-bg)' },
  typePill:       { padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' },
  pctWrap:        { display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'center' },
  miniBarWrap:    { width: 60, height: 4, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' },
  miniBarFill:    { height: '100%', borderRadius: 99 },
  gradeBadge:     { color: '#fff', borderRadius: 5, padding: '2px 10px', fontSize: 12, fontWeight: 800 },
  btnView:        { padding: '4px 9px', borderRadius: 5, background: 'var(--accent-bg)', color: 'var(--accent)', border: '1px solid var(--accent-border)', cursor: 'pointer', fontWeight: 600, fontSize: 15, lineHeight: 1 },
  btnDel:         { padding: '4px 9px', borderRadius: 5, background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer', fontWeight: 700, fontSize: 12 },
  overlay:        { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 },
  modal:          { background: 'var(--bg)', borderRadius: 14, padding: 28, width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.25)', border: '1px solid var(--border)' },
  modalHeader:    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalClose:     { background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: 'var(--text)' },
  gradeHighlight: { borderRadius: 10, padding: '16px', textAlign: 'center', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 },
  gradeLabel:     { fontSize: 36, fontWeight: 900, color: '#fff' },
  gradePct:       { fontSize: 22, fontWeight: 700, color: 'rgba(255,255,255,0.85)' },
  detailGrid:     { display: 'flex', flexDirection: 'column', gap: 8 },
  detailRow:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '9px 12px', background: 'var(--code-bg)', borderRadius: 7, border: '1px solid var(--border)' },
  detailLabel:    { fontSize: 12, fontWeight: 600, color: 'var(--text)', minWidth: 120 },
  detailValue:    { fontSize: 13, fontWeight: 600, color: 'var(--text-h)', textAlign: 'right' },
  btnBack:        { padding: '8px 18px', borderRadius: 7, background: 'var(--bg)', color: 'var(--text-h)', border: '1px solid var(--border)', cursor: 'pointer', fontWeight: 600, fontSize: 14 },
};
