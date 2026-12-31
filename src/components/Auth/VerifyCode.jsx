import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { verifyEmailCode, resendEmailCode } from '../../services/authApi';
import { useAuth } from '../../context/AuthContext';
import { CODIGO_DEMO } from '../../services/demo/clienteDemo';

const RESEND_COOLDOWN = 30; // segundos

export default function VerifyCode() {
  const location = useLocation();
  const navigate = useNavigate();
  const { reloadProfile } = useAuth();

  const email = location.state?.email;

  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [resendMsg, setResendMsg] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  function startCooldown() {
    setCooldown(RESEND_COOLDOWN);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCooldown((c) => {
        if (c <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  }

  if (!email) {
    return (
      <div className="admin-login-wrap">
        <div className="admin-login-card bracket">
          <h2>Falta información</h2>
          <p className="sub">
            No encontramos el correo a verificar. Vuelve a{' '}
            <Link to="/registro" style={{ color: 'var(--accent-ink)' }}>
              registrarte
            </Link>{' '}
            para recibir un nuevo código.
          </p>
        </div>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await verifyEmailCode(email, code.trim());
      await reloadProfile();
      navigate('/cuenta');
    } catch (err) {
      setError(err.message || 'Código incorrecto o expirado. Intenta de nuevo o reenvía el código.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError(null);
    setResendMsg(null);
    try {
      await resendEmailCode(email);
      setResendMsg(`En la demo el código sigue siendo ${CODIGO_DEMO}.`);
      startCooldown();
    } catch (err) {
      setError(err.message || 'No se pudo reenviar el código. Intenta de nuevo en unos segundos.');
    }
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card bracket">
        <h2>Verifica tu correo</h2>
        <p className="sub">
          En la tienda real llega un código al correo <strong>{email}</strong>. En esta demo no se
          envían correos: el código es <strong>{CODIGO_DEMO}</strong>.
        </p>

        {error && <div className="admin-error">{error}</div>}
        {resendMsg && (
          <div className="admin-error" style={{ background: '#E4F5EA', borderColor: '#8FD1A8', color: '#1E6B3D' }}>
            {resendMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="admin-field">
            <label>Código de verificación</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 8))}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={8}
              placeholder="00000000"
              style={{ letterSpacing: '0.3em', fontFamily: "'JetBrains Mono', monospace", fontSize: 20, textAlign: 'center' }}
              required
              autoFocus
            />
          </div>
          <button className="admin-submit" type="submit" disabled={loading || code.length < 6}>
            {loading ? 'Verificando…' : 'Verificar código'}
          </button>
        </form>

        <p className="sub" style={{ marginTop: 18, marginBottom: 0, textAlign: 'center' }}>
          {cooldown > 0 ? (
            <>Puedes pedir otro código en {cooldown}s</>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-ink)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 'inherit',
                textDecoration: 'underline',
                padding: 0,
              }}
            >
              Reenviar código
            </button>
          )}
        </p>
      </div>
    </div>
  );
}
