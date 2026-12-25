// Top bar + menu. Menu items are shown only if the role is allowed.
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const MENU = [
  { to: '/', label: 'Dashboard', roles: ['owner', 'manager', 'cashier', 'inventory', 'karigar'] },
  { to: '/rates', label: 'Rates', roles: ['owner', 'manager', 'cashier', 'inventory'] },
  { to: '/pricing', label: 'Pricing', roles: ['owner', 'manager', 'cashier'] },
  { to: '/users', label: 'Users', roles: ['owner', 'manager'] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div>
      <header className="topbar">
        <strong>Sushil Jewellers</strong>
        <nav>
          {MENU.filter((m) => m.roles.includes(user.role)).map((m) => (
            <NavLink key={m.to} to={m.to} end>{m.label}</NavLink>
          ))}
        </nav>
        <span className="who">{user.name} ({user.role}) <button onClick={logout}>Logout</button></span>
      </header>
      <main className="page"><Outlet /></main>
    </div>
  );
}
