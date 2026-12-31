import { categories } from '../../data/categories';

/**
 * Riel de filtros del catálogo. En escritorio va fijo a la izquierda;
 * en móvil se convierte en una cortina lateral.
 */
export default function Filters({
  open,
  onClose,
  search,
  onSearch,
  selectedCats,
  onToggleCat,
  counts,
  priceMin,
  priceMax,
  bounds,
  onPrice,
  onlyAvailable,
  onAvailable,
  activeCount,
  onClearAll,
}) {
  const step = 1000;

  function handleMin(value) {
    onPrice(Math.min(Number(value), priceMax - step), priceMax);
  }
  function handleMax(value) {
    onPrice(priceMin, Math.max(Number(value), priceMin + step));
  }

  const span = bounds.max - bounds.min || 1;
  const fillLeft = ((priceMin - bounds.min) / span) * 100;
  const fillRight = ((bounds.max - priceMax) / span) * 100;

  return (
    <aside className={`fc-rail ${open ? 'is-open' : ''}`} aria-label="Filtros del catálogo">
      <div className="fc-rail-head">
        <span>Filtros</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="fc-clear" onClick={onClearAll} disabled={activeCount === 0}>
            Limpiar
          </button>
          <button className="fc-drawer-close" onClick={onClose} aria-label="Cerrar filtros">
            ×
          </button>
        </div>
      </div>

      <div className="fc-group">
        <h4 className="fc-group-title">Buscar</h4>
        <div className="fc-search">
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Nombre, código o material…"
            aria-label="Buscar productos"
          />
          {search && (
            <button className="fc-search-x" onClick={() => onSearch('')} aria-label="Borrar búsqueda">
              ×
            </button>
          )}
        </div>
      </div>

      <div className="fc-group">
        <h4 className="fc-group-title">Categoría</h4>
        <ul className="fc-cats">
          {categories.map((c) => {
            const n = counts[c.id] || 0;
            return (
              <li key={c.id}>
                <label className={`fc-cat ${n === 0 ? 'is-empty' : ''}`}>
                  <input
                    type="checkbox"
                    checked={selectedCats.includes(c.id)}
                    onChange={() => onToggleCat(c.id)}
                  />
                  <span className="fc-cat-name">{c.label}</span>
                  <span className="fc-cat-count">{n}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="fc-group">
        <h4 className="fc-group-title">Precio</h4>
        <div className="fc-price-inputs">
          <div className="fc-price-field">
            <span>$</span>
            <input
              type="number"
              value={priceMin}
              min={bounds.min}
              max={priceMax}
              step={step}
              onChange={(e) => handleMin(e.target.value)}
              aria-label="Precio mínimo"
            />
          </div>
          <span className="fc-price-dash">—</span>
          <div className="fc-price-field">
            <span>$</span>
            <input
              type="number"
              value={priceMax}
              min={priceMin}
              max={bounds.max}
              step={step}
              onChange={(e) => handleMax(e.target.value)}
              aria-label="Precio máximo"
            />
          </div>
        </div>

        <div className="fc-slider">
          <div className="fc-slider-track" />
          <div className="fc-slider-fill" style={{ left: `${fillLeft}%`, right: `${fillRight}%` }} />
          <input
            type="range"
            min={bounds.min}
            max={bounds.max}
            step={step}
            value={priceMin}
            onChange={(e) => handleMin(e.target.value)}
            aria-label="Deslizador de precio mínimo"
          />
          <input
            type="range"
            min={bounds.min}
            max={bounds.max}
            step={step}
            value={priceMax}
            onChange={(e) => handleMax(e.target.value)}
            aria-label="Deslizador de precio máximo"
          />
        </div>
        <div className="fc-price-hint">Arrastra o escribe el rango en pesos</div>
      </div>

      <div className="fc-group">
        <h4 className="fc-group-title">Disponibilidad</h4>
        <label className="fc-toggle">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => onAvailable(e.target.checked)}
          />
          <span>Mostrar solo lo que hay en stock</span>
        </label>
      </div>
    </aside>
  );
}
