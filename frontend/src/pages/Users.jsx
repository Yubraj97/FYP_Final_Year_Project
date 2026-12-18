import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Users() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'cashier' });
  const [msg, setMsg] = useState('');

  const load = () => api('/users').then(setUsers).catch((e) => setMsg(e.message));
  useEffect(() => { load(); api('/users/roles').then(setRoles).catch(() => {}); }, []);

  async function addUser(e) {
    e.preventDefault(); setMsg('');
    try {
      await api('/users', { method: 'POST', body: form });
      setForm({ name: '', email: '', password: '', role: 'cashier' });
      setMsg('User created'); load();
    } catch (err) { setMsg(err.message); }
  }
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div>
      <h2>Users</h2>
      {msg && <p className="muted">{msg}</p>}
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
        <tbody>{users.map((u) => (
          <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.status}</td></tr>
        ))}</tbody>
      </table>

      {user.role === 'owner' && (
        <form className="card" onSubmit={addUser}>
          <h3>Add user (owner only)</h3>
          <input placeholder="Name" value={form.name} onChange={set('name')} required />
          <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
          <input type="password" placeholder="Password (min 8)" value={form.password} onChange={set('password')} required />
          <select value={form.role} onChange={set('role')}>
            {roles.map((r) => <option key={r}>{r}</option>)}
          </select>
          <button type="submit">Create</button>
        </form>
      )}
    </div>
  );
}
