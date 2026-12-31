import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { categories } from '../../data/categories';
import ProductIcon from '../shared/icons/ProductIcons';

export default function CategoryCarousel() {
  const trackRef = useRef(null);
  const navigate = useNavigate();

  return (
    <div className="cat-carousel">
      <div className="cat-carousel-head">
        <span className="cat-carousel-title">Explora por categoría</span>
      </div>
      <div className="cat-carousel-track" ref={trackRef}>
        {categories.map((c) => (
          <button
            key={c.id}
            className="cat-carousel-card bracket"
            onClick={() => navigate(`/catalogo?categoria=${c.id}`)}
          >
            <div className="cat-carousel-icon">
              <ProductIcon name={c.icon} />
            </div>
            <span>{c.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
