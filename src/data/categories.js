import { tienda } from './tienda';

// Las categorías se configuran en src/data/tienda.js
export const categories = tienda.categorias;

export function catLabel(id) {
  return categories.find((c) => c.id === id)?.label || id;
}

// Icono de la categoría (para productos sin foto)
export function iconoDe(id) {
  return categories.find((c) => c.id === id)?.icon || 'tool';
}
