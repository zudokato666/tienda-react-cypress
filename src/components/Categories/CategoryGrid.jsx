import { Link } from 'react-router-dom';
import { categories } from '../../data/categories';
import ProductIcon from '../shared/icons/ProductIcons';

/**
 * Directorio de pasillos. La numeración no es adorno: en un depósito
 * los pasillos van numerados y es así como el cliente los ubica.
 */
export default function CategoryGrid({ products }) {
  const countFor = (id) => products.filter((p) => p.category === id).length;

  return (
    <section className="pc-section">
      <div className="pc-wrap">
        <div className="pc-section-head">
          <div>
            <span className="pc-eyebrow-dark">Directorio</span>
            <h2>Busca por pasillo</h2>
          </div>
          <span className="pc-section-note">{categories.length} pasillos</span>
        </div>

        <div className="pc-board">
          <div className="pc-aisles">
            {categories.map((c, i) => {
              const n = countFor(c.id);
              return (
                <Link key={c.id} to={`/catalogo?categoria=${c.id}`} className="pc-aisle">
                  <span className="pc-aisle-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="pc-aisle-text">
                    <span className="pc-aisle-name">{c.label}</span>
                    <span className="pc-aisle-count">
                      {n} {n === 1 ? 'referencia' : 'referencias'}
                    </span>
                  </span>
                  <span className="pc-aisle-icon">
                    <ProductIcon name={c.icon} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
