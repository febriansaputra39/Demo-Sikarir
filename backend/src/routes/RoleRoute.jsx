import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ROLE_ALIASES = {
  admin: 'admin',
  perusahaan: 'Perusahaan',
  pencarikerja: 'PencariKerja',
  pencari_kerja: 'PencariKerja',
  'pencari-kerja': 'PencariKerja'
};

const DASHBOARD_PATHS = {
  admin: '/admin',
  Perusahaan: '/perusahaan',
  PencariKerja: '/pencari-kerja'
};

export function normalizeRole(role) {
  const key = String(role || '').trim().toLowerCase();
  return ROLE_ALIASES[key] || null;
}

export function getDashboardPath(role) {
  const normalized = normalizeRole(role);
  return DASHBOARD_PATHS[normalized] || '/login';
}

export function RoleRoute({ allowedRole, children }) {
  const { role, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const normalizedUserRole = normalizeRole(role);
  const normalizedAllowedRole = normalizeRole(allowedRole);

  if (!normalizedUserRole || normalizedUserRole !== normalizedAllowedRole) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return children ? children : <Outlet />;
}

export default RoleRoute;
