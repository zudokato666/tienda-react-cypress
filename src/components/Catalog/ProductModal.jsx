import { useState } from 'react';
import ProductIcon from '../shared/icons/ProductIcons';
import { catLabel, iconoDe } from '../../data/categories';
import { formatPrice } from '../../utils/formatPrice';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { sendSingleToWhatsapp } from '../../utils/whatsapp';

const STAFF_ROLES = ['admin_principal', 'admin', 'empleado'];

export default function ProductModal({ product, onClose }) {
  const { addToCart } = useCart();
  const { role, profile } = useAuth();
  const isStaff = STAFF_ROLES.includes(role);
  const [imgIndex, setImgIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  if (!product) return null;

  const images = product.images || [];
  const hasImage = images.length > 0;
  const hasMultiple = images.length > 1;

  function prevImg(e) {
    e.stopPropagation();
    setImgIndex((i) => (i - 1 + images.length) % images.length);
  }
  function nextImg(e) {
    e.stopPropagation();
    setImgIndex((i) => (i + 1) % images.length);
  }

  return (
    <div
      className="modal-overlay open"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-top">
          <h3>{product.name}</h3>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-icon" style={{ position: 'relative' }}>
          {hasImage ? (
            <img
              src={images[imgIndex]}
              alt={product.name}
              onClick={() => setZoomOpen(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <ProductIcon name={product.icon || iconoDe(product.category)} />
          )}

          {hasMultiple && (
            <>
              <button
                onClick={prevImg}
                aria-label="Imagen anterior"
                style={carouselArrowStyle('left')}
              >
                ‹
              </button>
              <button
                onClick={nextImg}
                aria-label="Siguiente imagen"
                style={carouselArrowStyle('right')}
              >
                ›
              </button>
              <div
                style={{
                  position: 'absolute',
                  bottom: 8,
                  left: 0,
                  right: 0,
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={(e) => {
                      e.stopPropagation();
                      setImgIndex(i);
                    }}
                    aria-label={`Ver imagen ${i + 1}`}
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      background: i === imgIndex ? 'var(--accent)' : 'rgba(255,255,255,0.7)',
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </div>
        <p className="desc" style={{ marginBottom: 16 }}>
          {product.description}
        </p>
        <div className="modal-specs">
          {(product.specs || []).map(([k, v]) => (
            <div className="spec-row" key={k}>
              <span>{k}</span>
              <span>{v}</span>
            </div>
          ))}
          <div className="spec-row">
            <span>Categoría</span>
            <span>{catLabel(product.category)}</span>
          </div>
          <div className="spec-row">
            <span>SKU</span>
            <span>{product.sku}</span>
          </div>
          <div className="spec-row">
            <span>Precio</span>
            <span>{formatPrice(product.price)} COP</span>
          </div>
        </div>
        {!isStaff && (
          <div className="modal-actions">
            <button
              className="add-btn"
              onClick={() => {
                addToCart(product.id);
                onClose();
              }}
            >
              Agregar al carrito
            </button>
            <button className="modal-whatsapp" onClick={() => sendSingleToWhatsapp(product, profile)}>
              Consultar este producto
            </button>
          </div>
        )}
      </div>

      {zoomOpen && hasImage && (
        <div className="zoom-overlay" onClick={() => setZoomOpen(false)}>
          <button className="zoom-close-btn" onClick={() => setZoomOpen(false)} aria-label="Cerrar">
            ✕
          </button>
          <img src={images[imgIndex]} alt={product.name} />
          {hasMultiple && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImg(e);
                }}
                aria-label="Imagen anterior"
                style={{ ...carouselArrowStyle('left'), left: 20 }}
              >
                ‹
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImg(e);
                }}
                aria-label="Siguiente imagen"
                style={{ ...carouselArrowStyle('right'), right: 20 }}
              >
                ›
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function carouselArrowStyle(side) {
  return {
    position: 'absolute',
    top: '50%',
    [side]: 6,
    transform: 'translateY(-50%)',
    width: 28,
    height: 28,
    borderRadius: '50%',
    border: 'none',
    background: 'rgba(20,41,29,0.55)',
    color: '#fff',
    fontSize: 18,
    lineHeight: 1,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
}
