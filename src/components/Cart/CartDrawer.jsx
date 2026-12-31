import { useState } from 'react';
import { useProductsContext } from '../../context/ProductsContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { cartEntries, cartTotal, sendCartToWhatsapp } from '../../utils/whatsapp';
import { formatPrice } from '../../utils/formatPrice';
import { createOrder } from '../../services/ordersApi';
import CartItem from './CartItem';

export default function CartDrawer() {
  const { cart, isOpen, closeCart, clearCart } = useCart();
  const { isAuthenticated, profile } = useAuth();
  const { products } = useProductsContext();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const entries = cartEntries(cart, products);
  const total = cartTotal(entries);

  // Sin cuenta se puede consultar igual: se abre WhatsApp con el detalle.
  // Con cuenta, además queda el pedido registrado y con número de
  // seguimiento, que es lo que permite verlo luego en "Mis pedidos".
  async function handleSend() {
    if (!isAuthenticated) {
      sendCartToWhatsapp(entries, null);
      closeCart();
      return;
    }

    setSending(true);
    setError(null);
    try {
      const order = await createOrder(entries, profile);
      sendCartToWhatsapp(entries, profile, order.order_number);
      clearCart();
      closeCart();
    } catch (err) {
      setError(err.message || 'No se pudo registrar tu pedido. Intenta de nuevo.');
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className={`overlay ${isOpen ? 'open' : ''}`} onClick={closeCart} />
      <div className={`drawer ${isOpen ? 'open' : ''}`}>
        <div className="drawer-head">
          <h3>Tu carrito</h3>
          <button className="close-btn" onClick={closeCart}>
            ✕
          </button>
        </div>
        <div className="drawer-body">
          {entries.length === 0 ? (
            <div className="empty-cart">
              Tu carrito está vacío.
              <br />
              Agrega productos del catálogo para consultar disponibilidad.
            </div>
          ) : (
            entries.map((e) => <CartItem key={e.id} entry={e} />)
          )}
        </div>
        <div className="drawer-foot">
          {error && <div className="admin-error" style={{ marginBottom: 12 }}>{error}</div>}
          <div className="total-row">
            <span className="k">Total estimado</span>
            <span className="v mono">{formatPrice(total)}</span>
          </div>
          <button
            className="whatsapp-btn"
            disabled={entries.length === 0 || sending}
            onClick={handleSend}
          >
            {sending ? 'Registrando pedido…' : '📩 Consultar por WhatsApp'}
          </button>
          <div className="drawer-note">
            {isAuthenticated
              ? 'Se registra tu pedido y se abre WhatsApp con el detalle ya escrito. Tú confirmas y envías.'
              : 'Se abre WhatsApp con el detalle ya escrito. Si inicias sesión, además queda registrado y puedes seguirlo desde tu cuenta.'}
          </div>
        </div>
      </div>
    </>
  );
}
