import { useState, useEffect } from 'react';

const API = 'http://localhost:5000/api/employees';

const EMPTY = { name: '', age: '', mobile: '', department: '', position: '', salary: '' };

export default function EmployeeTable() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm]           = useState(EMPTY);
  const [selected, setSelected]   = useState(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch(API);
      setEmployees(await res.json());
    } catch {
      setError('Failed to fetch employees.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, age: Number(form.age), salary: Number(form.salary) }),
      });
      if (!res.ok) throw new Error();
      setForm(EMPTY);
      fetchAll();
    } catch {
      setError('Failed to add employee.');
    }
  };

  const handleDelete = async (id) => {
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    fetchAll();
  };

  return (
    <section style={{ padding: '32px 20px', maxWidth: 900, margin: '0 auto', textAlign: 'left' }}>
      <h2 style={{ color: 'var(--text-h)', marginBottom: 24 }}>Employee Management</h2>

      {/* ── Add Form ── */}
      <form onSubmit={handleSubmit} style={styles.form}>
        {[
          { key: 'name',       placeholder: 'Full Name',   type: 'text'   },
          { key: 'age',        placeholder: 'Age',         type: 'number' },
          { key: 'mobile',     placeholder: 'Mobile No.',  type: 'text'   },
          { key: 'department', placeholder: 'Department',  type: 'text'   },
          { key: 'position',   placeholder: 'Position',    type: 'text'   },
          { key: 'salary',     placeholder: 'Salary (₹)',  type: 'number' },
        ].map(({ key, placeholder, type }) => (
          <input
            key={key}
            type={type}
            placeholder={placeholder}
            value={form[key]}
            required
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            style={styles.input}
          />
        ))}
        <button type="submit" style={styles.btnPrimary}>Add Employee</button>
      </form>

      {error && <p style={{ color: 'red', marginBottom: 12 }}>{error}</p>}

      {/* ── Table ── */}
      {loading ? (
        <p style={{ color: 'var(--text)' }}>Loading…</p>
      ) : employees.length === 0 ? (
        <p style={{ color: 'var(--text)' }}>No employees found. Add one above.</p>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['#', 'Name', 'Age', 'Mobile', 'Department', 'Position', 'Actions'].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {employees.map((emp, i) => (
                <tr key={emp._id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                  <td style={styles.td}>{i + 1}</td>
                  <td style={styles.td}>{emp.name}</td>
                  <td style={styles.td}>{emp.age}</td>
                  <td style={styles.td}>{emp.mobile}</td>
                  <td style={styles.td}>{emp.department}</td>
                  <td style={styles.td}>{emp.position}</td>
                  <td style={{ ...styles.td, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button onClick={() => setSelected(emp)} style={styles.btnView}>
                      View Details
                    </button>
                    <button onClick={() => handleDelete(emp._id)} style={styles.btnDelete}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Modal ── */}
      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ color: 'var(--text-h)', marginTop: 0 }}>Employee Details</h3>
            <div style={styles.grid}>
              {[
                ['Name',       selected.name],
                ['Age',        selected.age],
                ['Mobile',     selected.mobile],
                ['Department', selected.department],
                ['Position',   selected.position],
                ['Salary',     `₹${selected.salary.toLocaleString()}`],
                ['Added On',   new Date(selected.createdAt).toLocaleDateString()],
              ].map(([label, value]) => (
                <div key={label} style={styles.detailRow}>
                  <span style={styles.label}>{label}</span>
                  <span style={styles.value}>{value}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setSelected(null)} style={{ ...styles.btnPrimary, marginTop: 20, width: '100%' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

const styles = {
  form: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 28,
    background: 'var(--code-bg)',
    padding: 20,
    borderRadius: 10,
    border: '1px solid var(--border)',
  },
  input: {
    flex: '1 1 160px',
    padding: '9px 12px',
    borderRadius: 6,
    border: '1px solid var(--border)',
    background: 'var(--bg)',
    color: 'var(--text-h)',
    fontSize: 14,
    outline: 'none',
  },
  btnPrimary: {
    padding: '9px 20px',
    borderRadius: 6,
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 14,
  },
  btnView: {
    padding: '5px 12px',
    borderRadius: 5,
    background: 'var(--accent-bg)',
    color: 'var(--accent)',
    border: '1px solid var(--accent-border)',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  btnDelete: {
    padding: '5px 12px',
    borderRadius: 5,
    background: 'rgba(239,68,68,0.1)',
    color: '#ef4444',
    border: '1px solid rgba(239,68,68,0.4)',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 500,
  },
  tableWrap: {
    overflowX: 'auto',
    borderRadius: 10,
    border: '1px solid var(--border)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 14,
    minWidth: 600,
  },
  thead: { background: 'var(--accent)', color: '#fff' },
  th: { padding: '12px 14px', textAlign: 'left', fontWeight: 600, whiteSpace: 'nowrap' },
  td: { padding: '11px 14px', color: 'var(--text-h)', verticalAlign: 'middle' },
  trEven: { background: 'var(--bg)' },
  trOdd:  { background: 'var(--code-bg)' },
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: 16,
  },
  modal: {
    background: 'var(--bg)',
    borderRadius: 12,
    padding: 28,
    width: '100%',
    maxWidth: 420,
    boxShadow: 'var(--shadow)',
    border: '1px solid var(--border)',
  },
  grid: { display: 'flex', flexDirection: 'column', gap: 10 },
  detailRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '8px 12px',
    background: 'var(--code-bg)',
    borderRadius: 6,
    border: '1px solid var(--border)',
  },
  label: { color: 'var(--text)', fontSize: 13, fontWeight: 500 },
  value: { color: 'var(--text-h)', fontSize: 14, fontWeight: 600 },
};
