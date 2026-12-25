import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

// Each module card; "to" = page that already exists. Others are planned for later sprints.
const MODULES = [
  { name: 'Daily Rates & Pricing', to: '/rates', roles: ['owner', 'manager', 'cashier', 'inventory'] },
  { name: 'Price Calculator', to: '/pricing', roles: ['owner', 'manager', 'cashier'] },
  { name: 'POS, Estimates & Invoices', roles: ['owner', 'manager', 'cashier'] },
  { name: 'Products & Inventory', roles: ['owner', 'manager', 'inventory'] },
  { name: 'Customers & Khata', roles: ['owner', 'manager', 'cashier'] },
  { name: 'Orders & Repairs', roles: ['owner', 'manager', 'karigar'] },
  { name: 'Reports & Audit Logs', roles: ['owner', 'manager'] },
];
const fmt = (v) => Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 });

export default function Dashboard() {
  const { user } = useAuth();
  const [rates, setRates] = useState({});
  useEffect(() => { api('/rates/latest').then(setRates).catch(() => {}); }, []);
  const showRates = user.role !== 'karigar';

  return (
    <div>
      <h2>Welcome, {user.name}</h2>
      <p className="muted">Your role: <b>{user.role}</b></p>

      {showRates && (
        <div className="grid">
          {['gold', 'silver'].map((m) => (
            <Link to="/rates" className="card rate-card" key={m}>
              <div className="muted">Today's {m} rate / tola</div>
              <div className="big">{rates[m] ? 'NPR ' + fmt(rates[m].rate) : 'Not set'}</div>
            </Link>
          ))}
        </div>
      )}

      <h3>Modules</h3>
      <div className="grid">
        {MODULES.filter((m) => m.roles.includes(user.role)).map((m) =>
          m.to ? (
            <Link to={m.to} className="card" key={m.name}>{m.name}<p className="muted">Open</p></Link>
          ) : (
            <div className="card" key={m.name}>{m.name}<p className="muted">Coming in a later sprint</p></div>
          ))}
      </div>
    </div>
  );
}
