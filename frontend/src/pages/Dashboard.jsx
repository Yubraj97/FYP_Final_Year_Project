import { useAuth } from '../context/AuthContext.jsx';

// Placeholder modules from the proposal. Each will become a real page in later sprints.
const MODULES = [
  { name: 'Daily Rates & Pricing', roles: ['owner', 'cashier'] },
  { name: 'POS, Estimates & Invoices', roles: ['owner', 'manager', 'cashier'] },
  { name: 'Products & Inventory', roles: ['owner', 'manager', 'inventory'] },
  { name: 'Customers & Khata', roles: ['owner', 'manager', 'cashier'] },
  { name: 'Orders & Repairs', roles: ['owner', 'manager', 'karigar'] },
  { name: 'Reports & Audit Logs', roles: ['owner', 'manager'] },
];

export default function Dashboard() {
  const { user } = useAuth();
  return (
    <div>
      <h2>Welcome, {user.name}</h2>
      <p className="muted">Your role: <b>{user.role}</b>. Modules available to you:</p>
      <div className="grid">
        {MODULES.filter((m) => m.roles.includes(user.role)).map((m) => (
          <div className="card" key={m.name}>{m.name}<p className="muted">Coming in a later sprint</p></div>
        ))}
      </div>
    </div>
  );
}
