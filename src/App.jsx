import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ProductsProvider } from './context/ProductsContext';
import Nav from './components/Nav/Nav';
import CartDrawer from './components/Cart/CartDrawer';
import CartSync from './components/Cart/CartSync';
import ProtectedRoute from './components/shared/ProtectedRoute';
import FranjaDemo from './components/shared/FranjaDemo';

import Home from './components/Home';
import NotFound from './components/NotFound';
import Catalog from './components/Catalog/Catalog';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import VerifyCode from './components/Auth/VerifyCode';
import ForgotPassword from './components/Auth/ForgotPassword';
import ResetPassword from './components/Auth/ResetPassword';
const Account = lazy(() => import('./components/Account/Account'));
import PrivacyPolicy from './components/Legal/PrivacyPolicy';
const Dashboard = lazy(() => import('./components/Admin/Dashboard'));
const UsersManagement = lazy(() => import('./components/Admin/UsersManagement'));
const Orders = lazy(() => import('./components/Admin/Orders'));
const Summary = lazy(() => import('./components/Admin/Summary'));

const STAFF_ROLES = ['admin_principal', 'admin', 'empleado'];

export default function App() {
  return (
    <AuthProvider>
      <ProductsProvider>
        <CartProvider>
          <div className="pc-shell">
          <FranjaDemo />
          <Nav />

          <Suspense fallback={<div className="admin-loading">Cargando…</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalogo" element={<Catalog />} />

            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Register />} />
            <Route path="/verificar" element={<VerifyCode />} />
            <Route path="/olvide-contrasena" element={<ForgotPassword />} />
            <Route path="/restablecer-contrasena" element={<ResetPassword />} />
            <Route path="/politica-tratamiento-datos" element={<PrivacyPolicy />} />

            <Route
              path="/cuenta"
              element={
                <ProtectedRoute>
                  <Account />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute roles={STAFF_ROLES}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/resumen"
              element={
                <ProtectedRoute roles={STAFF_ROLES}>
                  <Summary />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pedidos"
              element={
                <ProtectedRoute roles={STAFF_ROLES}>
                  <Orders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/usuarios"
              element={
                <ProtectedRoute roles={STAFF_ROLES}>
                  <UsersManagement />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>

          <CartDrawer />
          <CartSync />
          </div>
        </CartProvider>
      </ProductsProvider>
    </AuthProvider>
  );
}
