import { createContext, useContext, useCallback, useEffect, useState } from 'react';
import { getVisibleProducts } from '../services/productsApi';
import { supabase } from '../services/supabaseClient';

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getVisibleProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los productos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();

    // Escucha cambios en tiempo real: si el admin crea, edita, oculta o
    // elimina un producto, el catálogo (y el carrito) se refrescan solos.
    // Requiere que la tabla "products" esté agregada a la publicación
    // "supabase_realtime" (ver sql/schema.sql, paso 12).
    const channel = supabase
      .channel('products-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        reload();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [reload]);

  return (
    <ProductsContext.Provider value={{ products, loading, error, reload }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProductsContext() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProductsContext debe usarse dentro de <ProductsProvider>');
  return ctx;
}
