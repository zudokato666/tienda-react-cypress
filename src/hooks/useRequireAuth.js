import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Devuelve una función `requireAuth(action)` que ejecuta `action(profile)`
 * solo si hay sesión activa Y el usuario ya registró su teléfono (necesario
 * para poder incluirlo en el mensaje de WhatsApp y así facilitar detectar
 * suplantaciones). Si falta algo, redirige en vez de ejecutar la acción.
 */
export function useRequireAuth() {
  const { isAuthenticated, profile } = useAuth();
  const navigate = useNavigate();

  function requireAuth(action) {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!profile?.phone_number) {
      navigate('/cuenta', { state: { requirePhone: true } });
      return;
    }
    action(profile);
  }

  return requireAuth;
}
