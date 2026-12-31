import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProductsContext } from '../../context/ProductsContext';
import { categories, catLabel } from '../../data/categories';
import { formatPrice } from '../../utils/formatPrice';
import Filters from './Filters';
import ProductCard from './ProductCard';
import ProductModal from './ProductModal';
import './Catalog.css';
import { tienda } from '../../data/tienda';

const SORTS = [
  { id: 'relevancia', label: 'Orden sugerido' },
  { id: 'precio-asc', label: 'Precio: menor a mayor' },
  { id: 'precio-desc', label: 'Precio: mayor a menor' },
  { id: 'nombre', label: 'Nombre (A–Z)' },
  { id: 'nuevos', label: 'Más recientes' },
];

function roundDown(n, to) {
  return Math.floor(n / to) * to;
}
function roundUp(n, to) {
  return Math.ceil(n / to) * to;
}

export default function Catalog() {
  const { products, loading, error } = useProductsContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const [modalProduct, setModalProduct] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState('relevancia');
  const [view, setView] = useState('grid');

  // El buscador de la portada llega como ?q=… Si ya estábamos en el
  // catálogo, el componente no se vuelve a montar, así que sincronizamos.
  const queryParam = searchParams.get('q') || '';
  useEffect(() => {
    setSearch(queryParam);
  }, [queryParam]);

  // Las categorías vienen de la URL, así que un enlace del inicio o un
  // filtro compartido siguen funcionando.
  const selectedCats = useMemo(() => {
    const raw = searchParams.get('categoria');
    if (!raw) return [];
    return raw.split(',').filter((id) => categories.some((c) => c.id === id));
  }, [searchParams]);

  // Los topes del rango de precio salen del catálogo real, no de un número fijo.
  const bounds = useMemo(() => {
    const prices = products.map((p) => Number(p.price) || 0);
    if (prices.length === 0) return { min: 0, max: 100000 };
    const min = roundDown(Math.min(...prices), 1000);
    const max = roundUp(Math.max(...prices), 1000);
    return { min, max: max > min ? max : min + 1000 };
  }, [products]);

  // El precio arranca en null: mientras nadie lo toque, el rango sigue
  // automáticamente los topes reales del catálogo (que llegan después de
  // cargar los productos). Si lo fijáramos de entrada, un catálogo que
  // cargue tarde quedaría recortado por un tope viejo.
  const [price, setPrice] = useState(null);

  const priceMin = price?.min ?? bounds.min;
  const priceMax = price?.max ?? bounds.max;
  const priceTouched = priceMin !== bounds.min || priceMax !== bounds.max;

  function setCats(next) {
    const params = new URLSearchParams(searchParams);
    if (next.length === 0) params.delete('categoria');
    else params.set('categoria', next.join(','));
    setSearchParams(params, { replace: true });
  }

  function toggleCat(id) {
    setCats(
      selectedCats.includes(id) ? selectedCats.filter((c) => c !== id) : [...selectedCats, id]
    );
  }

  function clearAll() {
    setSearch('');
    setOnlyAvailable(false);
    setPrice(null);
    const params = new URLSearchParams(searchParams);
    params.delete('categoria');
    params.delete('q');
    setSearchParams(params, { replace: true });
  }

  // Conteo por categoría: refleja los demás filtros activos (menos el de
  // categoría) para que los números digan la verdad de lo que verías.
  const counts = useMemo(() => {
    const term = search.trim().toLowerCase();
    const base = products.filter((p) => {
      const value = Number(p.price) || 0;
      if (value < priceMin || value > priceMax) return false;
      if (onlyAvailable && typeof p.stock === 'number' && p.stock <= 0) return false;
      if (term) {
        const haystack = `${p.name} ${p.sku} ${p.description || ''}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
    return base.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {});
  }, [products, search, priceMin, priceMax, onlyAvailable]);

  const list = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = products.filter((p) => {
      if (selectedCats.length > 0 && !selectedCats.includes(p.category)) return false;
      const value = Number(p.price) || 0;
      if (value < priceMin || value > priceMax) return false;
      if (onlyAvailable && typeof p.stock === 'number' && p.stock <= 0) return false;
      if (term) {
        const haystack = `${p.name} ${p.sku} ${p.description || ''}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sort === 'precio-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sort === 'precio-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sort === 'nombre') sorted.sort((a, b) => a.name.localeCompare(b.name, 'es'));
    else if (sort === 'nuevos')
      sorted.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    return sorted;
  }, [products, selectedCats, search, priceMin, priceMax, onlyAvailable, sort]);

  const activeCount =
    selectedCats.length + (search.trim() ? 1 : 0) + (onlyAvailable ? 1 : 0) + (priceTouched ? 1 : 0);

  // Con la cortina de filtros abierta, el fondo no debe desplazarse.
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  return (
    <div className="fc">
      <header className="fc-head">
        <div className="fc-head-eyebrow">Catálogo</div>
        <h1>Herramienta, material y todo lo de la obra</h1>
        <p>
          Filtra por categoría, precio o disponibilidad. Los precios y el stock son los que
          tenemos hoy en tienda; confirmamos la entrega final por WhatsApp.
        </p>
      </header>

      <div className="fc-body">
        <Filters
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          search={search}
          onSearch={setSearch}
          selectedCats={selectedCats}
          onToggleCat={toggleCat}
          counts={counts}
          priceMin={priceMin}
          priceMax={priceMax}
          bounds={bounds}
          onPrice={(min, max) => setPrice({ min, max })}
          onlyAvailable={onlyAvailable}
          onAvailable={setOnlyAvailable}
          activeCount={activeCount}
          onClearAll={clearAll}
        />

        {drawerOpen && (
          <button className="fc-scrim" onClick={() => setDrawerOpen(false)} aria-label="Cerrar filtros" />
        )}

        <main>
          <div className="fc-toolbar">
            <button className="fc-filter-btn" onClick={() => setDrawerOpen(true)}>
              Filtros {activeCount > 0 && <b>{activeCount}</b>}
            </button>

            <div className="fc-count">
              <b>{list.length}</b> {list.length === 1 ? 'referencia' : 'referencias'}
            </div>

            <div className="fc-toolbar-right">
              <select
                className="fc-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Ordenar resultados"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>

              <div className="fc-view" role="group" aria-label="Cambiar vista">
                <button
                  className={view === 'grid' ? 'is-on' : ''}
                  onClick={() => setView('grid')}
                  aria-label="Ver en cuadrícula"
                  aria-pressed={view === 'grid'}
                >
                  <GridIcon />
                </button>
                <button
                  className={view === 'list' ? 'is-on' : ''}
                  onClick={() => setView('list')}
                  aria-label="Ver en lista"
                  aria-pressed={view === 'list'}
                >
                  <ListIcon />
                </button>
              </div>
            </div>
          </div>

          {activeCount > 0 && (
            <div className="fc-chips">
              {search.trim() && (
                <span className="fc-chip">
                  “{search.trim()}”
                  <button onClick={() => setSearch('')} aria-label="Quitar búsqueda">
                    ×
                  </button>
                </span>
              )}
              {selectedCats.map((id) => (
                <span key={id} className="fc-chip">
                  {catLabel(id)}
                  <button onClick={() => toggleCat(id)} aria-label={`Quitar ${catLabel(id)}`}>
                    ×
                  </button>
                </span>
              ))}
              {priceTouched && (
                <span className="fc-chip">
                  {formatPrice(priceMin)} – {formatPrice(priceMax)}
                  <button
                    onClick={() => setPrice(null)}
                    aria-label="Quitar filtro de precio"
                  >
                    ×
                  </button>
                </span>
              )}
              {onlyAvailable && (
                <span className="fc-chip">
                  Solo en stock
                  <button onClick={() => setOnlyAvailable(false)} aria-label="Quitar filtro de stock">
                    ×
                  </button>
                </span>
              )}
            </div>
          )}

          {loading && (
            <div className="fc-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="fc-skeleton" />
              ))}
            </div>
          )}

          {error && (
            <div className="fc-state">
              <h3>No pudimos cargar el catálogo</h3>
              <p>{error}</p>
              <button onClick={() => window.location.reload()}>Reintentar</button>
            </div>
          )}

          {!loading && !error && list.length > 0 && (
            <div className={`fc-grid ${view === 'list' ? 'is-list' : ''}`}>
              {list.map((p) => (
                <ProductCard key={p.id} product={p} onOpenModal={setModalProduct} />
              ))}
            </div>
          )}

          {!loading && !error && list.length === 0 && (
            <div className="fc-state">
              <h3>Ningún producto coincide</h3>
              <p>
                {activeCount > 0
                  ? 'Prueba ampliando el rango de precio o quitando alguna categoría.'
                  : 'Todavía no hay productos publicados en el catálogo.'}
              </p>
              {activeCount > 0 && <button onClick={clearAll}>Quitar todos los filtros</button>}
            </div>
          )}

          <div className="fc-foot">
            <span>{tienda.nombre} — Catálogo</span>
            <span>
              {list.length} de {products.length} referencias
            </span>
          </div>
        </main>
      </div>

      <ProductModal product={modalProduct} onClose={() => setModalProduct(null)} />
    </div>
  );
}

function GridIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="0" y="0" width="7" height="7" />
      <rect x="9" y="0" width="7" height="7" />
      <rect x="0" y="9" width="7" height="7" />
      <rect x="9" y="9" width="7" height="7" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="0" y="1" width="16" height="3" />
      <rect x="0" y="6.5" width="16" height="3" />
      <rect x="0" y="12" width="16" height="3" />
    </svg>
  );
}
