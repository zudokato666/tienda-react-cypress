import { useCallback, useEffect, useState } from 'react';
import { getVisibleProducts, getAllProductsForAdmin } from '../services/productsApi';

/**
 * @param {boolean} admin - si true, trae todos los productos (requiere sesión); si false, solo visibles.
 */
export function useProducts(admin = false) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = admin ? await getAllProductsForAdmin() : await getVisibleProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los productos.');
    } finally {
      setLoading(false);
    }
  }, [admin]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { products, loading, error, reload };
}
