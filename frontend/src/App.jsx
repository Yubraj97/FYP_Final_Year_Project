import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Users from './pages/Users.jsx';
import Rates from './pages/Rates.jsx';
import Pricing from './pages/Pricing.jsx';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/rates" element={<ProtectedRoute roles={['owner', 'manager', 'cashier', 'inventory']}><Rates /></ProtectedRoute>} />
        <Route path="/pricing" element={<ProtectedRoute roles={['owner', 'manager', 'cashier']}><Pricing /></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute roles={['owner', 'manager']}><Users /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}
