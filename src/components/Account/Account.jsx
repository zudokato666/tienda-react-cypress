import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { updateMyProfile, changeMyPassword } from '../../services/profilesApi';
import { getMyOrders } from '../../services/ordersApi';
import { updateOrderStatus } from '../../services/ordersApi';
import ConfirmDialog from '../shared/ConfirmDialog';
import { useOrdersRealtime } from '../../hooks/useOrdersRealtime';
import PhoneInput from '../shared/PhoneInput';
import { findCountryByIso } from '../../data/countries';
import { validatePhoneNumber } from '../../data/phoneRules';
import { tienda } from '../../data/tienda';

const ROLE_LABELS = {
  admin_principal: 'Administrador Principal',
  admin: 'Administrador',
  empleado: 'Empleado',
  cliente: 'Cliente',
};

const STAFF_ROLES = ['admin_principal', 'admin', 'empleado'];

export default function Account() {
  const { profile, session, reloadProfile, signOut, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState('perfil');
  const isStaff = STAFF_ROLES.includes(role);
  const requirePhone = location.state?.requirePhone;

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1>Mi cuenta</h1>
        <button className="admin-logout" onClick={signOut}>
          Cerrar sesión
        </button>
      </div>

      {requirePhone && (
        <div
          className="admin-error"
          style={{ background: '#FFF7E0', borderColor: '#E8D49A', color: '#7A5A00', marginBottom: 20 }}
        >
          Para poder enviar pedidos por WhatsApp necesitamos tu número de teléfono registrado.
          Ve a "Mi perfil" → "Editar datos" y complétalo.
        </div>
      )}

      {isStaff && (
        <div
          className="admin-login-card bracket"
          style={{
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            padding: 20,
          }}
        >
          <div>
            <h4 style={{ margin: '0 0 4px', fontFamily: "'Space Grotesk', sans-serif", fontSize: 15 }}>
              Panel de administración
            </h4>
            <p className="sub" style={{ margin: 0 }}>
              Tienes acceso al dashboard de {tienda.nombre} ({ROLE_LABELS[role]}).
            </p>
          </div>
          <button className="admin-new-btn" style={{ margin: 0, whiteSpace: 'nowrap' }} onClick={() => navigate('/admin/resumen')}>
            Ir al Dashboard →
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button
          className={`filter-btn ${tab === 'perfil' ? 'active' : ''}`}
          onClick={() => setTab('perfil')}
        >
          Mi perfil
        </button>
        <button
          className={`filter-btn ${tab === 'password' ? 'active' : ''}`}
          onClick={() => setTab('password')}
        >
          Cambiar contraseña
        </button>
        <button
          className={`filter-btn ${tab === 'pedidos' ? 'active' : ''}`}
          onClick={() => setTab('pedidos')}
        >
          Mis pedidos
        </button>
      </div>

      {tab === 'perfil' && (
        <ProfileTab profile={profile} email={session?.user?.email} onSaved={reloadProfile} />
      )}
      {tab === 'password' && <PasswordTab />}
      {tab === 'pedidos' && <OrdersTab />}
    </div>
  );
}

function ProfileTab({ profile, email, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phoneCountryIso, setPhoneCountryIso] = useState(profile?.phone_country_iso || 'CO');
  const [phoneNumber, setPhoneNumber] = useState(profile?.phone_number || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  if (!profile) {
    return <div className="admin-loading">Cargando tu perfil…</div>;
  }

  function startEdit() {
    setFullName(profile.full_name || '');
    setPhoneCountryIso(profile.phone_country_iso || 'CO');
    setPhoneNumber(profile.phone_number || '');
    setEditing(true);
    setMsg(null);
    setError(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg(null);
    setError(null);

    const validation = validatePhoneNumber(phoneCountryIso, phoneNumber);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    setSaving(true);
    try {
      const country = findCountryByIso(phoneCountryIso);
      await updateMyProfile({
        full_name: fullName,
        phone_country_iso: phoneCountryIso,
        phone_country_code: country.code,
        phone_number: phoneNumber,
      });
      await onSaved();
      setMsg('Tus datos se guardaron correctamente.');
      setEditing(false);
    } catch (err) {
      setError(err.message || 'No se pudieron guardar los cambios.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-login-card bracket" style={{ maxWidth: 480 }}>
      <p className="sub" style={{ marginBottom: 4 }}>
        Rol: <strong>{ROLE_LABELS[profile.role] || profile.role || '—'}</strong>
      </p>
      <p className="sub" style={{ marginBottom: 20 }}>
        Correo: <strong>{email}</strong> (no editable aquí)
      </p>

      {msg && (
        <div className="admin-error" style={{ background: '#E4F5EA', borderColor: '#8FD1A8', color: '#1E6B3D' }}>
          {msg}
        </div>
      )}
      {error && <div className="admin-error">{error}</div>}

      {!editing ? (
        <>
          <div className="admin-field">
            <label>Nombre completo</label>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--ink)' }}>
              {profile.full_name || <span style={{ color: 'var(--ink-faint)' }}>Sin definir</span>}
            </p>
          </div>
          <div className="admin-field">
            <label>Teléfono</label>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--ink)' }}>
              {profile.phone_number ? (
                `${findCountryByIso(profile.phone_country_iso).code} ${profile.phone_number}`
              ) : (
                <span style={{ color: 'var(--ink-faint)' }}>Sin definir</span>
              )}
            </p>
          </div>
          <button className="admin-submit" type="button" onClick={startEdit}>
            Editar datos
          </button>
        </>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="admin-field">
            <label>Nombre completo</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className="admin-field">
            <label>Teléfono</label>
            <PhoneInput
              countryIso={phoneCountryIso}
              number={phoneNumber}
              onCountryChange={setPhoneCountryIso}
              onNumberChange={setPhoneNumber}
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className="admin-cancel-btn"
              type="button"
              onClick={() => setEditing(false)}
              style={{ flex: 1 }}
            >
              Cancelar
            </button>
            <button
              className="admin-submit"
              type="submit"
              disabled={saving || !validatePhoneNumber(phoneCountryIso, phoneNumber).valid}
              style={{ flex: 1 }}
            >
              {saving ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function PasswordTab() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg(null);
    setError(null);
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setSaving(true);
    try {
      await changeMyPassword(password);
      setMsg('Tu contraseña se actualizó correctamente.');
      setPassword('');
      setConfirm('');
    } catch (err) {
      setError(err.message || 'No se pudo cambiar la contraseña.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-login-card bracket" style={{ maxWidth: 480 }}>
      {msg && (
        <div className="admin-error" style={{ background: '#E4F5EA', borderColor: '#8FD1A8', color: '#1E6B3D' }}>
          {msg}
        </div>
      )}
      {error && <div className="admin-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="admin-field">
          <label>Nueva contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            autoComplete="new-password"
          />
        </div>
        <div className="admin-field">
          <label>Confirmar nueva contraseña</label>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
          />
        </div>
        <button className="admin-submit" type="submit" disabled={saving}>
          {saving ? 'Actualizando…' : 'Actualizar contraseña'}
        </button>
      </form>
    </div>
  );
}

const STATUS_LABELS = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  aceptada: 'Aceptada',
  denegada: 'Denegada',
};
const STATUS_CLASS = {
  pendiente: 'pending',
  en_proceso: 'processing',
  aceptada: 'accepted',
  denegada: 'denied',
};

function OrdersTab() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  function reload() {
    return getMyOrders()
      .then(setOrders)
      .catch((err) => setError(err.message || 'No se pudieron cargar tus pedidos.'));
  }

  useEffect(() => {
    reload();
  }, []);

  useOrdersRealtime(reload);

  async function handleCancel() {
    setCancelling(true);
    try {
      await updateOrderStatus(cancelTarget.id, 'denegada');
      setCancelTarget(null);
      await reload();
    } catch (err) {
      setError(err.message || 'No se pudo cancelar el pedido.');
    } finally {
      setCancelling(false);
    }
  }

  if (error) return <div className="admin-error">{error}</div>;
  if (orders === null) return <div className="admin-loading">Cargando tus pedidos…</div>;
  if (orders.length === 0) {
    return (
      <div className="admin-empty">
        Todavía no has hecho ningún pedido. Cuando envíes tu carrito por WhatsApp, aparecerá
        aquí con su estado.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {orders.map((o) => (
        <div key={o.id} className="admin-login-card bracket" style={{ maxWidth: 560 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h4 style={{ margin: 0, fontFamily: "'Space Grotesk', sans-serif", fontSize: 16 }}>
              Pedido #{o.order_number}
            </h4>
            <span className={`admin-badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABELS[o.status]}</span>
          </div>
          <p className="sub" style={{ marginBottom: 12 }}>
            {new Date(o.created_at).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}
          </p>
          {(o.order_items || []).map((item) => (
            <div className="spec-row" key={item.id}>
              <span>{item.product_name} × {item.quantity}</span>
              <span>{formatPriceLocal(item.subtotal)}</span>
            </div>
          ))}
          <div className="spec-row" style={{ fontWeight: 700, borderTop: '1px solid var(--line)', marginTop: 6 }}>
            <span>Total</span>
            <span>{formatPriceLocal(o.total)}</span>
          </div>
          {o.status === 'pendiente' && (
            <button
              className="admin-cancel-btn"
              style={{ width: '100%', marginTop: 14 }}
              onClick={() => setCancelTarget(o)}
            >
              Cancelar pedido
            </button>
          )}
        </div>
      ))}

      {cancelTarget && (
        <ConfirmDialog
          title="¿Cancelar este pedido?"
          message={`El pedido #${cancelTarget.order_number} quedará marcado como denegado. Esta acción no se puede deshacer.`}
          confirmLabel={cancelling ? 'Cancelando…' : 'Sí, cancelar'}
          danger
          onConfirm={handleCancel}
          onCancel={() => setCancelTarget(null)}
        />
      )}
    </div>
  );
}

function formatPriceLocal(n) {
  return '$' + Number(n || 0).toLocaleString('es-CO');
}
