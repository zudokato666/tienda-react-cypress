import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { tienda } from '../../data/tienda';

const STAFF_ROLES = ['admin_principal', 'admin', 'empleado'];

export default function Nav() {
  const { cart, openCart } = useCart();
  const { isAuthenticated, role, profile } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const totalItems = Object.values(cart).reduce((a, q) => a + q, 0);
  const isHome = location.pathname === '/';
  const isCatalog = location.pathname.startsWith('/catalogo');
  const isStaff = STAFF_ROLES.includes(role);

  const close = () => setMenuOpen(false);
  const hoy = tienda.horarios[0];

  return (
    <>
      <div className="pc-service">
        <div className="pc-wrap">
          <a className="pc-service-item" href="/#ubicacion">
            <PinIcon />
            {tienda.direccion} · {tienda.ciudad}
          </a>
          <span className="pc-service-item">
            <ClockIcon />
            <b>{hoy.dias}</b> {hoy.horas}
          </span>
        </div>
      </div>

      <nav className="pc-nav">
        <div className="pc-nav-inner">
          <Link to="/" className="pc-brand" onClick={close}>
            <img src={tienda.logo} alt="" />
            <span className="pc-brand-text">
              <span className="pc-brand-name">{tienda.nombreCorto}</span>
              <span className="pc-brand-sub">{tienda.tipoNegocio}</span>
            </span>
          </Link>

          <div className={`pc-nav-links ${menuOpen ? 'is-open' : ''}`}>
            <Link to="/" className={`pc-nav-link ${isHome ? 'is-active' : ''}`} onClick={close}>
              Inicio
            </Link>
            <Link
              to="/catalogo"
              className={`pc-nav-link ${isCatalog ? 'is-active' : ''}`}
              onClick={close}
            >
              Catálogo
            </Link>
            {isStaff && (
              <Link to="/admin/resumen" className="pc-nav-link" onClick={close}>
                Panel
              </Link>
            )}
            <Link
              to={isAuthenticated ? '/cuenta' : '/login'}
              className="pc-nav-link"
              onClick={close}
            >
              {isAuthenticated ? profile?.full_name?.split(' ')[0] || 'Mi cuenta' : 'Iniciar sesión'}
            </Link>
          </div>

          <div className="pc-nav-right">
            {!isStaff && (
              <button className="pc-cart" onClick={openCart}>
                Carrito <b>{totalItems}</b>
              </button>
            )}
            <button
              className="pc-burger"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={menuOpen}
            >
              <BurgerIcon open={menuOpen} />
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M12 22s8-6.2 8-12a8 8 0 1 0-16 0c0 5.8 8 12 8 12z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

function BurgerIcon({ open }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      {open ? (
        <path
          d="M4 4l12 12M16 4L4 16"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ) : (
        <>
          <rect y="3" width="20" height="2.4" />
          <rect y="8.8" width="20" height="2.4" />
          <rect y="14.6" width="20" height="2.4" />
        </>
      )}
    </svg>
  );
}
