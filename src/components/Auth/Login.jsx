import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { tienda } from '../../data/tienda';
import { CUENTAS_DEMO } from '../../services/demo/datosDemo';

const STAFF_ROLES = ['admin_principal', 'admin', 'empleado'];

export default function Login() {
  const { signIn, isLocked } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e, cuenta) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { profile } = await signIn(cuenta ? cuenta.email : email, cuenta ? cuenta.password : password);
      if (profile && STAFF_ROLES.includes(profile.role)) {
        navigate('/admin/resumen');
      } else {
        navigate('/cuenta');
      }
    } catch (err) {
      if (err.message?.includes('Email not confirmed')) {
        setError(
          'Tu correo aún no está verificado. Revisa tu bandeja o regístrate de nuevo para recibir otro código.'
        );
      } else {
        setError(err.message || 'No se pudo iniciar sesión.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card bracket">
        <h2>Iniciar sesión</h2>
        <p className="sub">Entra a tu cuenta de {tienda.nombre}.</p>

        {error && <div className="admin-error">{error}</div>}

        {/* DEMO: acceso directo con cuentas de ejemplo */}
        <div className="demo-cuentas">
          <span>Prueba la demo como:</span>
          <div>
            {CUENTAS_DEMO.map((c) => (
              <button key={c.email} type="button" disabled={loading} onClick={(e) => handleSubmit(e, c)}>
                {c.rol}
              </button>
            ))}
          </div>
        </div>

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
          <div className="admin-field">
            <label>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <div style={{ textAlign: 'right', marginTop: 6 }}>
              <Link to="/olvide-contrasena" style={{ color: 'var(--accent-ink)', fontSize: 12 }}>
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </div>
          <button className="admin-submit" type="submit" disabled={loading || isLocked}>
            {loading ? 'Ingresando…' : isLocked ? 'Bloqueado temporalmente' : 'Ingresar'}
          </button>
        </form>

        <p className="sub" style={{ marginTop: 18, marginBottom: 0 }}>
          ¿No tienes cuenta?{' '}
          <Link to="/registro" style={{ color: 'var(--accent-ink)' }}>
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}
