import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUpWithEmail } from '../../services/authApi';
import { tienda } from '../../data/tienda';

export default function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [acceptedPolicy, setAcceptedPolicy] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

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
    if (!acceptedPolicy) {
      setError('Debes aceptar la Política de Tratamiento de Datos Personales para continuar.');
      return;
    }

    setLoading(true);
    try {
      await signUpWithEmail(email, password, fullName, acceptedPolicy);
      // Pasamos el correo por state para la pantalla de verificación
      navigate('/verificar', { state: { email } });
    } catch (err) {
      setError(err.message || 'No se pudo crear la cuenta.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card bracket">
        <h2>Crear cuenta</h2>
        <p className="sub">Regístrate para hacer seguimiento a tus pedidos en {tienda.nombre}.</p>

        {error && <div className="admin-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="admin-field">
            <label>Nombre completo</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </div>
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
          <div className="admin-field">
            <label>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>
          <div className="admin-field">
            <label>Confirmar contraseña</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          <div className="consent-checkbox-row">
            <input
              type="checkbox"
              id="acceptPolicy"
              checked={acceptedPolicy}
              onChange={(e) => setAcceptedPolicy(e.target.checked)}
            />
            <label htmlFor="acceptPolicy">
              He leído y acepto la{' '}
              <Link to="/politica-tratamiento-datos" target="_blank" style={{ color: 'var(--accent-ink)' }}>
                Política de Tratamiento de Datos Personales
              </Link>{' '}
              de {tienda.nombre}.
            </label>
          </div>
          <button className="admin-submit" type="submit" disabled={loading || !acceptedPolicy}>
            {loading ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <p className="sub" style={{ marginTop: 18, marginBottom: 0 }}>
          ¿Ya tienes cuenta? <Link to="/login" style={{ color: 'var(--accent-ink)' }}>Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
