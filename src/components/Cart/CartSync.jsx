import { useEffect, useRef, useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useProductsContext } from '../../context/ProductsContext';

/**
 * No renderiza nada visible (salvo un aviso temporal si se ajusta algo).
 * Se monta una sola vez en App para mantener el carrito honesto respecto
 * al catálogo real: si un producto se oculta, se elimina, o baja su stock
 * por debajo de lo que el cliente ya tenía en el carrito, se corrige solo.
 */
export default function CartSync() {
  const { cart, removeItem, changeQty } = useCart();
  const { products, loading } = useProductsContext();
  const [notice, setNotice] = useState(null);
  const noticeTimer = useRef(null);

  useEffect(() => {
    if (loading) return;

    Object.entries(cart).forEach(([id, qty]) => {
      const product = products.find((p) => String(p.id) === String(id));

      if (!product) {
        // Ya no existe o está oculto: se quita del carrito.
        removeItem(id);
        showNotice('Un producto ya no está disponible y se quitó de tu carrito.');
        return;
      }

      if (typeof product.stock === 'number' && qty > product.stock) {
        if (product.stock <= 0) {
          removeItem(id);
          showNotice(`"${product.name}" se agotó y se quitó de tu carrito.`);
        } else {
          changeQty(id, product.stock - qty); // baja la cantidad al máximo disponible
          showNotice(`Solo quedan ${product.stock} unidades de "${product.name}" — ajustamos la cantidad.`);
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, loading]);

  function showNotice(text) {
    setNotice(text);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 6000);
  }

  if (!notice) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'var(--ink)',
        color: '#fff',
        padding: '12px 18px',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 12,
        zIndex: 400,
        maxWidth: 360,
        textAlign: 'center',
        boxShadow: '0 10px 24px -8px rgba(0,0,0,0.35)',
      }}
    >
      {notice}
    </div>
  );
}
