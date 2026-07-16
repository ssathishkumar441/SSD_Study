import { useState, useEffect } from 'react';

const API = 'http://localhost:5000/api/studylogs';

const SUBJECTS = {
  Tamil:                ['Grammar', 'Literature', 'Comprehension', 'Writing', 'Poetry'],
  Maths:                ['Algebra', 'Geometry', 'Arithmetic', 'Statistics', 'Trigonometry'],
  'GS (General Studies)': ['History', 'Geography', 'Civics', 'Economics', 'Current Affairs'],
  Science:              ['Physics', 'Chemistry', 'Biology', 'Environmental Science', 'Practical'],
};

const toLocalISO = (d) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const EMPTY = { manualDateTime: '', subject: '', subcategory: '', remarks: '', timeLog: '', hoursSpent: '' };

export default function StudyLogForm({ onViewLearned }) {
  // captured ONCE when the form mounts — never ticks
  const [capturedAt]      = useState(() => new Date());
  const [form, setForm]   = useState(EMPTY);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const set = (key, val) =>
    setForm((f) => ({ ...f, [key]: val, ...(key === 'subject' ? { subcategory: '' } : {}) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          currentDateTime: capturedAt.toISOString(),
          hoursSpent: Number(form.hoursSpent),
        }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setSuccess('✅ Study log saved successfully!');
      setForm(EMPTY);
    } catch (err) {
      setError(err.message || 'Failed to save log.');
    }
  };

  return (
    <section style={s.section}>
      {/* Header row */}
      <div style={s.headerRow}>
        <h2 style={s.heading}>📚 Study Log Entry</h2>
        <button onClick={onViewLearned} style={s.btnLearned}>
          📖 Learned
        </button>
      </div>

      <form onSubmit={handleSubmit} style={s.card}>

        {/* Row 1 — Current DT (frozen) + Manual DT */}
        <div style={s.row}>
          <div style={s.field}>
            <label style={s.label}>
              Current Date &amp; Time
              <span style={s.badgeBlue}>Auto · Read-only</span>
            </label>
            <input
              readOnly
              value={capturedAt.toLocaleString()}
              style={{ ...s.input, background: 'var(--code-bg)', color: 'var(--text)', cursor: 'not-allowed' }}
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>
              Manual Date &amp; Time
              <span style={s.badgeGray}>Optional</span>
            </label>
            <input
              type="datetime-local"
              value={form.manualDateTime}
              max={toLocalISO(capturedAt)}
              onChange={(e) => set('manualDateTime', e.target.value)}
              style={s.input}
            />
          </div>
        </div>

        {/* Row 2 — Subject + Subcategory */}
        <div style={s.row}>
          <div style={s.field}>
            <label style={s.label}>Subject <span style={s.req}>*</span></label>
            <select required value={form.subject} onChange={(e) => set('subject', e.target.value)} style={s.input}>
              <option value="">— Select Subject —</option>
              {Object.keys(SUBJECTS).map((sub) => <option key={sub}>{sub}</option>)}
            </select>
          </div>
          <div style={s.field}>
            <label style={s.label}>Subcategory <span style={s.req}>*</span></label>
            <select
              required
              value={form.subcategory}
              onChange={(e) => set('subcategory', e.target.value)}
              disabled={!form.subject}
              style={{ ...s.input, opacity: form.subject ? 1 : 0.5 }}
            >
              <option value="">— Select Subcategory —</option>
              {(SUBJECTS[form.subject] || []).map((sc) => <option key={sc}>{sc}</option>)}
            </select>
          </div>
        </div>

        {/* Row 3 — Time Log + Hours Spent */}
        <div style={s.row}>
          <div style={s.field}>
            <label style={s.label}>Time Log <span style={s.req}>*</span></label>
            <input
              type="text"
              required
              placeholder="e.g. 09:00 AM – 11:00 AM"
              value={form.timeLog}
              onChange={(e) => set('timeLog', e.target.value)}
              style={s.input}
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Hours Spent <span style={s.req}>*</span></label>
            <input
              type="number"
              required
              min="0.1"
              step="0.1"
              placeholder="e.g. 2.5"
              value={form.hoursSpent}
              onChange={(e) => set('hoursSpent', e.target.value)}
              style={s.input}
            />
          </div>
        </div>

        {/* Row 4 — Remarks */}
        <div style={s.field}>
          <label style={s.label}>Remarks</label>
          <textarea
            rows={3}
            placeholder="Any additional notes or comments…"
            value={form.remarks}
            onChange={(e) => set('remarks', e.target.value)}
            style={{ ...s.input, resize: 'vertical', fontFamily: 'inherit' }}
          />
        </div>

        {error   && <p style={s.err}>{error}</p>}
        {success && <p style={s.ok}>{success}</p>}

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button type="submit" style={s.btnPrimary}>💾 Save Study Log</button>
          <button type="button" onClick={() => { setForm(EMPTY); setError(''); setSuccess(''); }} style={s.btnReset}>
            ↺ Reset
          </button>
        </div>
      </form>
    </section>
  );
}

const s = {
  section:    { padding: '32px 20px', maxWidth: 960, margin: '0 auto', textAlign: 'left' },
  headerRow:  { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  heading:    { color: 'var(--text-h)', margin: 0 },
  btnLearned: { padding: '10px 24px', borderRadius: 8, background: '#7c3aed', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 15, letterSpacing: 0.3, boxShadow: '0 2px 8px rgba(124,58,237,0.35)' },
  card:       { background: 'var(--code-bg)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 },
  row:        { display: 'flex', gap: 16, flexWrap: 'wrap' },
  field:      { display: 'flex', flexDirection: 'column', gap: 6, flex: '1 1 220px' },
  label:      { fontSize: 13, fontWeight: 600, color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: 6 },
  input:      { padding: '9px 12px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-h)', fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box' },
  badgeBlue:  { fontSize: 10, background: '#3b82f6', color: '#fff', borderRadius: 4, padding: '2px 7px', fontWeight: 700 },
  badgeGray:  { fontSize: 10, background: '#6b7280', color: '#fff', borderRadius: 4, padding: '2px 7px', fontWeight: 700 },
  req:        { color: '#ef4444', fontWeight: 700 },
  btnPrimary: { padding: '10px 28px', borderRadius: 7, background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 15 },
  btnReset:   { padding: '10px 20px', borderRadius: 7, background: 'transparent', color: 'var(--text)', border: '1px solid var(--border)', cursor: 'pointer', fontWeight: 600, fontSize: 14 },
  err:        { color: '#ef4444', fontSize: 13, margin: 0 },
  ok:         { color: '#22c55e', fontSize: 13, margin: 0 },
};
