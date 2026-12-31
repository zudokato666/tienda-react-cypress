import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';
import { useRealtimeTable } from '../../hooks/useRealtimeTable';

const STAFF_ROLES = ['admin_principal', 'admin', 'empleado'];

export default function AdminNav() {
  const { signOut, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isStaff = STAFF_ROLES.includes(role);
  const [pendingCount, setPendingCount] = useState(0);

  async function loadPendingCount() {
    const { count } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pendiente');
    setPendingCount(count || 0);
  }

  useEffect(() => {
    loadPendingCount();
  }, []);

  useRealtimeTable('orders', loadPendingCount);

  async function handleLogout() {
    await signOut();
    navigate('/login');
  }

  const links = [
    { to: '/admin/resumen', label: 'Resumen' },
    { to: '/admin/dashboard', label: 'Productos' },
    { to: '/admin/pedidos', label: 'Pedidos', badge: pendingCount },
    ...(isStaff ? [{ to: '/admin/usuarios', label: 'Usuarios' }] : []),
  ];

  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      {links.map((l) => {
        const active = location.pathname === l.to;
        return (
          <button
            key={l.to}
            className="admin-logout"
            onClick={() => navigate(l.to)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              ...(active ? { borderColor: 'var(--ink)', color: 'var(--ink)', fontWeight: 700 } : {}),
            }}
          >
            {l.label}
            {!!l.badge && (
              <span
                style={{
                  background: '#C24545',
                  color: '#fff',
                  borderRadius: 999,
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '1px 6px',
                  minWidth: 16,
                  textAlign: 'center',
                }}
              >
                {l.badge}
              </span>
            )}
          </button>
        );
      })}
      <button className="admin-logout" onClick={handleLogout}>
        Cerrar sesión
      </button>
    </div>
  );
}
