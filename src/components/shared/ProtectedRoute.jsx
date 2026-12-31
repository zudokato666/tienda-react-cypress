import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Protege una ruta. Por defecto exige cualquier sesión activa
 * (útil para /cuenta). Pasa `roles` para restringir a roles
 * específicos (ej. roles={['admin_principal', 'admin', 'empleado']}).
 */
export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return <div className="admin-loading">Verificando sesión…</div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(role)) {
    return <Navigate to="/cuenta" replace />;
  }
  return children;
}
