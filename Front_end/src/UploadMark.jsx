import { useState } from 'react';

const API = 'http://localhost:5000/api/marks';

const BEST_TEST_TOTAL = 200;

const EMPTY = { testType: '', testName: '', totalQuestions: '', correctAnswers: '', remarks: '' };

const grade = (pct) => {
  if (pct >= 90) return { label: 'A+', color: '#22c55e' };
  if (pct >= 75) return { label: 'A',  color: '#3b82f6' };
  if (pct >= 60) return { label: 'B',  color: '#f59e0b' };
  if (pct >= 40) return { label: 'C',  color: '#f97316' };
  return              { label: 'D',  color: '#ef4444' };
};

export default function UploadMark({ onViewMarks, onBack }) {
  const [form, setForm]       = useState(EMPTY);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const isBest   = form.testType === 'Best Test';
  const isWeekly = form.testType === 'My Test (W)';

  const totalQ = isBest
    ? BEST_TEST_TOTAL
    : (isWeekly && form.totalQuestions !== '' ? Number(form.totalQuestions) : null);

  const correct  = form.correctAnswers !== '' ? Number(form.correctAnswers) : null;
  const calcMark  = correct !== null ? +(correct * 1.5).toFixed(2) : null;
  const maxMark   = totalQ !== null ? +(totalQ * 1.5).toFixed(2) : null;
  const pct       = calcMark !== null && maxMark ? ((calcMark / maxMark) * 100).toFixed(1) : null;

  const set = (key, val) =>
    setForm((f) => ({ ...f, [key]: val, ...(key === 'testType' ? { testName: '', totalQuestions: '', correctAnswers: '' } : {}) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.testType)          { setError('Select a test type.'); return; }
    if (!form.testName.trim())   { setError('Enter a test name.'); return; }
    if (totalQ === null || totalQ <= 0) { setError('Enter total number of questions.'); return; }
    if (form.correctAnswers === '') { setError('Enter number of correct answers.'); return; }
    if (correct < 0)             { setError('Correct answers cannot be negative.'); return; }
    if (correct > totalQ)        { setError(`Correct answers cannot exceed total questions (${totalQ}).`); return; }
    try {
      const payload = {
        testType:       form.testType,
        testName:       form.testName.trim(),
        totalQuestions: totalQ,
        correctAnswers: correct,
        mark:           +(correct * 1.5).toFixed(2),
        remarks:        form.remarks.trim(),
      };
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setSuccess('✅ Mark saved successfully!');
      setForm(EMPTY);
    } catch (err) {
      setError(err.message || 'Failed to save mark.');
    }
  };

  return (
    <section style={s.section}>
      {/* Header */}
      
      <div style={s.headerRow}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          
          <div>
            <h1 style={s.heading}>Enter Mark Details</h1>
            {/* <h1 style={s.sub}>Select test type, choose a test, then enter your correct answers.</h1> */}
          </div>
        </div>
        <button onClick={onViewMarks} style={s.btnAll}>📊 All Marks</button>
      </div>

      <form onSubmit={handleSubmit} style={s.card}>

        {/* Row 1 — Test Type + Test Name */}
        <div style={s.row}>
          <div style={s.field}>
            <label style={s.label}>Test Type <span style={s.req}>*</span></label>
            <select required value={form.testType} onChange={(e) => set('testType', e.target.value)} style={s.select}>
              <option value="">— Select Test Type —</option>
              <option>Best Test</option>
              <option>My Test (W)</option>
            </select>
          </div>
          <div style={s.field}>
            <label style={s.label}>Test Name <span style={s.req}>*</span></label>
            <input
              type="text"
              required
              placeholder="Enter test name"
              value={form.testName}
              disabled={!form.testType}
              onChange={(e) => set('testName', e.target.value.toUpperCase())}
              style={{ ...s.input, opacity: form.testType ? 1 : 0.5, textTransform: 'uppercase' }}
            />
          </div>
        </div>

        {/* My Test (W) — Total Questions field */}
        {isWeekly && (
          <div style={s.field}>
            <label style={s.label}>Total Number of Questions <span style={s.req}>*</span></label>
            <input
              type="number"
              required
              min="1"
              placeholder="e.g. 50"
              value={form.totalQuestions}
              onChange={(e) => set('totalQuestions', e.target.value)}
              style={s.input}
            />
          </div>
        )}

        {/* Best Test info */}
        {isBest && (
          <div style={s.infoNote}>
            📌 Best Test — Fixed total: <strong>{BEST_TEST_TOTAL} questions</strong> · Each correct answer = <strong>1.5 marks</strong> · Max mark: <strong>{BEST_TEST_TOTAL * 1.5}</strong>
          </div>
        )}

        {/* Correct Answers + Calculated Mark */}
        {form.testName.trim() && (isBest || (isWeekly && form.totalQuestions !== '')) && (
          <div style={s.row}>
            <div style={s.field}>
              <label style={s.label}>
                Correct Answers <span style={s.req}>*</span>
                {totalQ && <span style={s.hint}>out of {totalQ}</span>}
              </label>
              <input
                type="number"
                required
                min="0"
                max={totalQ ?? undefined}
                placeholder={`0 – ${totalQ ?? '?'}`}
                value={form.correctAnswers}
                onChange={(e) => set('correctAnswers', e.target.value)}
                style={s.input}
              />
              {/* Progress bar */}
              {totalQ && correct !== null && (
                <div style={s.barWrap}>
                  <div style={{ ...s.barFill, width: `${Math.min((correct / totalQ) * 100, 100)}%`, background: pct ? grade(Number(pct)).color : '#6b7280' }} />
                </div>
              )}
            </div>

            {/* Calculated Mark display */}
            {calcMark !== null && (
              <div style={s.field}>
                <label style={s.label}>Calculated Mark <span style={s.badge}>correct × 1.5</span></label>
                <div style={{ ...s.calcBox, borderColor: pct ? grade(Number(pct)).color : 'var(--border)' }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: pct ? grade(Number(pct)).color : 'var(--text-h)' }}>
                    {calcMark}
                  </span>
                  <span style={{ fontSize: 13, color: 'var(--text)' }}>/ {maxMark}</span>
                  {pct && (
                    <span style={{ ...s.gradePill, background: grade(Number(pct)).color }}>
                      {grade(Number(pct)).label} · {pct}%
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Remarks */}
        <div style={s.field}>
          <label style={s.label}>Remarks <span style={s.opt}>(optional)</span></label>
          <textarea
            rows={2}
            placeholder="Any notes about this test…"
            value={form.remarks}
            onChange={(e) => set('remarks', e.target.value)}
            style={{ ...s.input, resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>

        {error   && <p style={s.err}>{error}</p>}
        {success && <p style={s.ok}>{success}</p>}

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button type="submit" style={s.btnPrimary}>💾 Submit</button>
          <button type="button" onClick={() => { setForm(EMPTY); setError(''); setSuccess(''); }} style={s.btnReset}>
            ↺ Reset
          </button>
        </div>
      </form>
      <button onClick={onBack} style={s.btnBack}>← Back</button>
    </section>
  );
}

const s = {
  section:   { padding: '32px 20px', maxWidth: 960, margin: '0 auto', textAlign: 'left' },
  headerRow: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  heading:   { color: 'var(--text-h)', margin: '0 0 4px' },
  sub:       { color: 'var(--text)', fontSize: 14, margin: 0 },
  btnBack:   { padding: '8px 18px', borderRadius: 7, background: 'var(--bg)', color: 'var(--text-h)', border: '1px solid var(--border)', cursor: 'pointer', fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap' },
  btnAll:    { padding: '10px 22px', borderRadius: 8, background: '#0ea5e9', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', boxShadow: '0 2px 8px rgba(14,165,233,0.3)' },
  card:      { background: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, display: 'flex', flexDirection: 'column', gap: 18 },
  row:       { display: 'flex', gap: 16, flexWrap: 'wrap' },
  field:     { display: 'flex', flexDirection: 'column', gap: 6, flex: '1 1 220px' },
  label:     { fontSize: 13, fontWeight: 600, color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: 6 },
  select:    { padding: '10px 12px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-h)', fontSize: 14, outline: 'none', width: '100%', cursor: 'pointer' },
  input:     { padding: '10px 12px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-h)', fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box' },
  req:       { color: '#ef4444', fontWeight: 700 },
  opt:       { color: 'var(--text)', fontWeight: 400, fontSize: 12 },
  hint:      { fontSize: 11, color: 'var(--text)', background: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: 4, padding: '1px 6px' },
  badge:     { fontSize: 10, background: '#7c3aed', color: '#fff', borderRadius: 4, padding: '2px 7px', fontWeight: 700 },
  infoNote:  { background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-h)' },
  calcBox:   { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, padding: '14px', borderRadius: 10, border: '2px solid', background: 'var(--bg)', minHeight: 90 },
  gradePill: { color: '#fff', borderRadius: 20, padding: '3px 12px', fontSize: 13, fontWeight: 700 },
  barWrap:   { height: 6, background: 'var(--border)', borderRadius: 99, overflow: 'hidden', marginTop: 4 },
  barFill:   { height: '100%', borderRadius: 99, transition: 'width 0.3s ease' },
  btnPrimary:{ padding: '10px 28px', borderRadius: 7, background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 15 },
  btnReset:  { padding: '10px 20px', borderRadius: 7, background: 'transparent', color: 'var(--text)', border: '1px solid var(--border)', cursor: 'pointer', fontWeight: 600, fontSize: 14 },
  err:       { color: '#ef4444', fontSize: 13, margin: 0 },
  ok:        { color: '#22c55e', fontSize: 13, margin: 0 },
};
