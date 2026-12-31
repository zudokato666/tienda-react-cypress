import { useState } from 'react';
import ProductIcon from '../shared/icons/ProductIcons';
import { catLabel, iconoDe } from '../../data/categories';
import { formatPrice } from '../../utils/formatPrice';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const STAFF_ROLES = ['admin_principal', 'admin', 'empleado'];
const LOW_STOCK = 5;

export default function ProductCard({ product, onOpenModal }) {
  const { cart, addToCart } = useCart();
  const { role } = useAuth();
  const isStaff = STAFF_ROLES.includes(role);
  const [added, setAdded] = useState(false);
  const [imgIndex, setImgIndex] = useState(0);

  const stock = typeof product.stock === 'number' ? product.stock : Infinity;
  const inCart = cart[product.id] || 0;
  const outOfStock = stock <= 0;
  const reachedLimit = stock !== Infinity && inCart >= stock;
  const lowStock = stock !== Infinity && stock > 0 && stock <= LOW_STOCK;

  const images = product.images || [];
  const hasImage = images.length > 0;
  const hasMultiple = images.length > 1;

  // Las primeras dos especificaciones se muestran en la ficha, como la
  // etiqueta de una bandeja de repuestos. El resto va en la ficha técnica.
  const specs = Array.isArray(product.specs) ? product.specs.slice(0, 2) : [];

  function handleAdd() {
    if (outOfStock || reachedLimit) return;
    addToCart(product.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 900);
  }

  function prevImg(e) {
    e.stopPropagation();
    setImgIndex((i) => (i - 1 + images.length) % images.length);
  }
  function nextImg(e) {
    e.stopPropagation();
    setImgIndex((i) => (i + 1) % images.length);
  }

  let stockLabel = 'En stock';
  let stockClass = '';
  if (outOfStock) {
    stockLabel = 'Agotado';
    stockClass = 'is-out';
  } else if (lowStock) {
    stockLabel = `Quedan ${stock}`;
    stockClass = 'is-low';
  }

  let addLabel = 'Agregar';
  if (outOfStock) addLabel = 'Agotado';
  else if (added) addLabel = 'Agregado';
  else if (reachedLimit) addLabel = 'Sin más stock';

  return (
    <article className="fc-card">
      <div className="fc-card-top">
        <span className="fc-sku">{product.sku}</span>
        <span className={`fc-stock ${stockClass}`}>{stockLabel}</span>
      </div>

      <div className="fc-media">
        {hasImage ? (
          <img src={images[imgIndex]} alt={product.name} loading="lazy" />
        ) : (
          <div className="fc-media-empty">
            <ProductIcon name={product.icon || iconoDe(product.category)} />
          </div>
        )}

        {hasMultiple && (
          <>
            <button className="fc-arrow is-left" onClick={prevImg} aria-label="Imagen anterior">
              ‹
            </button>
            <button className="fc-arrow is-right" onClick={nextImg} aria-label="Siguiente imagen">
              ›
            </button>
            <div className="fc-dots" aria-hidden="true">
              {images.map((_, i) => (
                <i key={i} className={i === imgIndex ? 'is-on' : ''} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="fc-card-body">
        <div className="fc-cat-tag">{catLabel(product.category)}</div>
        <h3>{product.name}</h3>

        {specs.length > 0 && (
          <dl className="fc-specs">
            {specs.map(([key, value], i) => (
              <div className="fc-spec" key={i}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="fc-card-foot">
        <div className="fc-price">
          {formatPrice(product.price)}
          <sup>COP</sup>
        </div>
        {!isStaff && (
          <button
            className={`fc-add ${added ? 'is-added' : ''}`}
            onClick={handleAdd}
            disabled={outOfStock || reachedLimit}
          >
            {addLabel}
          </button>
        )}
      </div>

      <button className="fc-sheet" onClick={() => onOpenModal(product)}>
        Ver ficha técnica
      </button>
    </article>
  );
}
