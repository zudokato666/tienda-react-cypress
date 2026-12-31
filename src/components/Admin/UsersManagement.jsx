import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { listAllProfiles, changeUserRole, updateEmployeePermissions } from '../../services/profilesApi';
import { findCountryByIso } from '../../data/countries';
import Pagination from '../shared/Pagination';
import AdminNav from './AdminNav';
import SearchInput from '../shared/SearchInput';
import { useRealtimeTable } from '../../hooks/useRealtimeTable';

const PAGE_SIZE = 8;

const ROLES = [
  { id: 'admin', label: 'Administrador' },
  { id: 'empleado', label: 'Empleado' },
  { id: 'cliente', label: 'Cliente' },
];

// Opciones que puede usar un Admin (no principal) para degradar a
// otro Admin — nunca puede dejarlo como "admin" de nuevo desde aquí,
// ni asignarle admin a alguien que no lo era.
const DEMOTE_ROLES = [
  { id: 'empleado', label: 'Empleado' },
  { id: 'cliente', label: 'Cliente' },
];

const ROLE_LABELS = {
  admin_principal: 'Administrador Principal',
  admin: 'Administrador',
  empleado: 'Empleado',
  cliente: 'Cliente',
};

export default function UsersManagement() {
  const { profile: myProfile } = useAuth();
  const isPrincipal = myProfile?.role === 'admin_principal';
  const isAdminOnly = myProfile?.role === 'admin';
  const canGrantPermissions = isPrincipal || isAdminOnly;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllProfiles();
      setUsers(data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useRealtimeTable('profiles', load);

  async function handleRoleChange(user, newRole) {
    setSavingId(user.id);
    setError(null);
    try {
      await changeUserRole(user.id, newRole);
      await load();
    } catch (err) {
      setError(err.message || 'No se pudo cambiar el rol. Verifica tus permisos.');
    } finally {
      setSavingId(null);
    }
  }

  async function handlePermissionToggle(user, permKey, value) {
    setSavingId(user.id);
    setError(null);
    try {
      await updateEmployeePermissions(user.id, { [permKey]: value });
      await load();
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el permiso.');
    } finally {
      setSavingId(null);
    }
  }

  const searched = search.trim()
    ? users.filter((u) => {
        const q = search.trim().toLowerCase();
        return (
          (u.full_name || '').toLowerCase().includes(q) ||
          (u.phone_number || '').includes(q) ||
          (ROLE_LABELS[u.role] || '').toLowerCase().includes(q) ||
          (u.email_confirmed_at ? 'validada' : 'falta por validar').includes(q)
        );
      })
    : users;

  const totalPages = Math.max(1, Math.ceil(searched.length / PAGE_SIZE));
  const pageUsers = searched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleSearchChange(value) {
    setSearch(value);
    setPage(1);
  }

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1>Gestión de usuarios</h1>
        <AdminNav />
      </div>

      {!isPrincipal && !isAdminOnly && (
        <div className="admin-error" style={{ background: '#FFF7E0', borderColor: '#E8D49A', color: '#7A5A00' }}>
          Puedes ver la lista de usuarios, pero no puedes cambiar roles ni permisos.
        </div>
      )}
      {isAdminOnly && (
        <div className="admin-error" style={{ background: '#FFF7E0', borderColor: '#E8D49A', color: '#7A5A00' }}>
          Como Administrador puedes degradar a otro Administrador a Empleado o Cliente. Solo el
          Administrador Principal puede ascender a alguien al rol de Administrador.
        </div>
      )}

      {error && <div className="admin-error">{error}</div>}
      {loading && <div className="admin-loading">Cargando usuarios…</div>}

      <SearchInput
        value={search}
        onChange={handleSearchChange}
        placeholder="Buscar por nombre, teléfono, rol o estado de validación…"
      />

      {!loading && !error && (
        <>
        <table className="admin-table">
          <thead>
            <tr>
              <th></th>
              <th>Nombre</th>
              <th>Teléfono</th>
              <th>Cuenta</th>
              <th>Rol actual</th>
              <th>Cambiar rol</th>
              <th>Permisos (solo empleados)</th>
            </tr>
          </thead>
          <tbody>
            {pageUsers.map((u) => {
              const country = findCountryByIso(u.phone_country_iso);
              const isValidated = Boolean(u.email_confirmed_at);
              // ¿Puede ESTE admin (no principal) tocar la fila de este usuario?
              const adminCanDemoteThisRow = isAdminOnly && u.role === 'admin';

              return (
                <tr key={u.id}>
                  <td>
                    {u.avatar_url ? (
                      <img className="admin-thumb" style={{ borderRadius: '50%' }} src={u.avatar_url} alt="" />
                    ) : (
                      <div
                        className="admin-thumb"
                        style={{
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: 12,
                          fontWeight: 700,
                          color: 'var(--ink-soft)',
                        }}
                      >
                        {(u.full_name || '?').trim().charAt(0).toUpperCase()}
                      </div>
                    )}
                  </td>
                  <td>{u.full_name || '—'}</td>
                  <td>{u.phone_number ? `${country.code} ${u.phone_number}` : '—'}</td>
                  <td>
                    <span className={`admin-badge ${isValidated ? 'visible' : 'pending'}`}>
                      {isValidated ? 'Validada' : 'Falta por validar'}
                    </span>
                  </td>
                  <td>
                    <span className="admin-badge visible">{ROLE_LABELS[u.role] || u.role}</span>
                  </td>
                  <td>
                    {u.role === 'admin_principal' ? (
                      <span style={{ fontSize: 11, color: 'var(--ink-faint)' }}>No editable</span>
                    ) : isPrincipal ? (
                      <select
                        value={u.role}
                        disabled={savingId === u.id}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        style={{
                          padding: '6px 8px',
                          border: '1px solid var(--line)',
                          background: 'var(--bg)',
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: 12,
                        }}
                      >
                        {ROLES.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    ) : adminCanDemoteThisRow ? (
                      <select
                        defaultValue=""
                        disabled={savingId === u.id}
                        onChange={(e) => {
                          if (e.target.value) handleRoleChange(u, e.target.value);
                          e.target.value = '';
                        }}
                        title="Degradar a este administrador"
                        style={{
                          padding: '6px 8px',
                          border: '1px dashed var(--ink-faint)',
                          background: 'var(--bg)',
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: 12,
                        }}
                      >
                        <option value="">Degradar a…</option>
                        {DEMOTE_ROLES.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--ink-faint)' }}>Sin permiso</span>
                    )}
                  </td>
                  <td>
                    {u.role === 'empleado' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <PermCheckbox
                          label="Crear productos"
                          checked={u.can_create_product}
                          disabled={!canGrantPermissions || savingId === u.id}
                          onChange={(v) => handlePermissionToggle(u, 'can_create_product', v)}
                        />
                        <PermCheckbox
                          label="Editar productos"
                          checked={u.can_edit_product}
                          disabled={!canGrantPermissions || savingId === u.id}
                          onChange={(v) => handlePermissionToggle(u, 'can_edit_product', v)}
                        />
                        <PermCheckbox
                          label="Mostrar/ocultar"
                          checked={u.can_toggle_visibility}
                          disabled={!canGrantPermissions || savingId === u.id}
                          onChange={(v) => handlePermissionToggle(u, 'can_toggle_visibility', v)}
                        />
                        <PermCheckbox
                          label="Gestionar stock"
                          checked={u.can_manage_stock}
                          disabled={!canGrantPermissions || savingId === u.id}
                          onChange={(v) => handlePermissionToggle(u, 'can_manage_stock', v)}
                        />
                      </div>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--ink-faint)' }}>
                        {u.role === 'cliente' ? 'No aplica' : 'Acceso total (por rol)'}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function PermCheckbox({ label, checked, disabled, onChange }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink-soft)' }}>
      <input
        type="checkbox"
        checked={!!checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: 'auto' }}
      />
      {label}
    </label>
  );
}
