import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { confirmPasswordReset } from '../../services/authApi';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await confirmPasswordReset(password);
      setDone(true);
      setTimeout(() => navigate('/cuenta'), 1800);
    } catch (err) {
      setError(
        err.message ||
          'No se pudo actualizar la contraseña. El enlace pudo haber expirado — solicita uno nuevo.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card bracket">
        <h2>Nueva contraseña</h2>
        <p className="sub">Elige la contraseña que vas a usar de ahora en adelante.</p>

        {error && <div className="admin-error">{error}</div>}
        {done && (
          <div
            className="admin-error"
            style={{ background: '#E4F5EA', borderColor: '#8FD1A8', color: '#1E6B3D' }}
          >
            Contraseña actualizada. Te estamos llevando a tu cuenta…
          </div>
        )}

        {!done && (
          <form onSubmit={handleSubmit}>
            <div className="admin-field">
              <label>Nueva contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                autoComplete="new-password"
                required
              />
            </div>
            <div className="admin-field">
              <label>Confirmar nueva contraseña</label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
            <button className="admin-submit" type="submit" disabled={loading}>
              {loading ? 'Actualizando…' : 'Actualizar contraseña'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
