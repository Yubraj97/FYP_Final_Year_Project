import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const fmt = (v) => Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 });

export default function Rates() {
  const { user } = useAuth();
  const [latest, setLatest] = useState({});
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({ metalType: 'gold', rate: '' });
  const [msg, setMsg] = useState('');

  const load = () => {
    api('/rates/latest').then(setLatest).catch((e) => setMsg(e.message));
    api('/rates/history').then(setHistory).catch(() => {});
  };
  useEffect(load, []);

  async function save(e) {
    e.preventDefault(); setMsg('');
    try {
      await api('/rates', { method: 'POST', body: form });
      setForm({ ...form, rate: '' }); setMsg('Rate saved'); load();
    } catch (err) { setMsg(err.message); }
  }

  return (
    <div>
      <h2>Daily Rates</h2>
      <p className="muted">Rate per 1 tola in NPR (reference: FeNeGoSiDA). Only the owner can change rates.</p>
      <div className="grid">
        {['gold', 'silver'].map((m) => (
          <div className="card rate-card" key={m}>
            <div className="muted">{m.toUpperCase()} / tola</div>
            <div className="big">{latest[m] ? 'NPR ' + fmt(latest[m].rate) : 'Not set'}</div>
            {latest[m] && <div className="muted">{new Date(latest[m].effectiveAt).toLocaleString()}</div>}
          </div>
        ))}
      </div>

      {user.role === 'owner' && (
        <form className="card" onSubmit={save}>
          <h3>Set today's rate</h3>
          <select value={form.metalType} onChange={(e) => setForm({ ...form, metalType: e.target.value })}>
            <option value="gold">Gold</option><option value="silver">Silver</option>
          </select>
          <input type="number" step="0.01" min="0" placeholder="Rate per tola (NPR)" value={form.rate}
            onChange={(e) => setForm({ ...form, rate: e.target.value })} required />
          <button type="submit">Save rate</button>
        </form>
      )}
      {msg && <p className="muted">{msg}</p>}

      <h3>Rate history</h3>
      <table>
        <thead><tr><th>Date</th><th>Metal</th><th>Rate / tola (NPR)</th><th>Set by</th></tr></thead>
        <tbody>
          {history.map((h) => (
            <tr key={h.id}><td>{new Date(h.effectiveAt).toLocaleString()}</td><td>{h.metalType}</td><td>{fmt(h.rate)}</td><td>{h.createdBy}</td></tr>
          ))}
          {history.length === 0 && <tr><td colSpan="4" className="muted">No rates yet</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
