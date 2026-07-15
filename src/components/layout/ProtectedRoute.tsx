import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { Role } from '../../types';

interface ProtectedRouteProps {
  allowedRole: Role;
  role: Role | null;
  children: ReactNode;
}

export function ProtectedRoute({ allowedRole, role, children }: ProtectedRouteProps) {
  if (!role) {
    return <Navigate to="/login" replace />;
  }

  if (role !== allowedRole) {
    return <Navigate to={role === 'admin' ? '/admin' : '/employee'} replace />;
  }

  return <>{children}</>;
}
