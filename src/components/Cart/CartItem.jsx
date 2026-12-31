import ProductIcon from '../shared/icons/ProductIcons';
import { formatPrice } from '../../utils/formatPrice';
import { iconoDe } from '../../data/categories';
import { useCart } from '../../context/CartContext';

export default function CartItem({ entry }) {
  const { changeQty, removeItem } = useCart();
  const hasImage = entry.images && entry.images.length > 0;

  return (
    <div className="cart-item">
      <div className="icon-mini">
        {hasImage ? (
          <img
            src={entry.images[0]}
            alt={entry.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <ProductIcon name={entry.icon || iconoDe(entry.category)} />
        )}
      </div>
      <div className="cart-item-info">
        <h4>{entry.name}</h4>
        <div className="sku">{entry.sku}</div>
        <div className="qty-row">
          <button className="qty-btn" onClick={() => changeQty(entry.id, -1)}>
            −
          </button>
          <span className="qty-val">{entry.qty}</span>
          <button
            className="qty-btn"
            onClick={() => changeQty(entry.id, 1)}
            disabled={typeof entry.stock === 'number' && entry.qty >= entry.stock}
          >
            +
          </button>
          <button className="remove-btn" onClick={() => removeItem(entry.id)}>
            QUITAR
          </button>
        </div>
      </div>
      <div className="cart-item-price">{formatPrice(entry.price * entry.qty)}</div>
    </div>
  );
}
