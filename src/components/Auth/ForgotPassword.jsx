import { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../../services/authApi';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err.message || 'No se pudo enviar el correo de recuperación.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card bracket">
        <h2>Recuperar contraseña</h2>
        <p className="sub">Te enviamos un enlace a tu correo para elegir una nueva contraseña.</p>

        {error && <div className="admin-error">{error}</div>}

        {sent ? (
          <div
            className="admin-error"
            style={{ background: '#E4F5EA', borderColor: '#8FD1A8', color: '#1E6B3D' }}
          >
            En la tienda real, aquí llega un enlace al correo para elegir una nueva contraseña.
            En esta demo no se envían correos: entra con una de las cuentas de ejemplo.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="admin-field">
              <label>Correo</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
            <button className="admin-submit" type="submit" disabled={loading}>
              {loading ? 'Enviando…' : 'Enviar enlace de recuperación'}
            </button>
          </form>
        )}

        <p className="sub" style={{ marginTop: 18, marginBottom: 0 }}>
          <Link to="/login" style={{ color: 'var(--accent-ink)' }}>
            ← Volver a iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
