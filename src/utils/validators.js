/**
 * Elimina etiquetas HTML/scripts de un texto antes de guardarlo.
 * No confiamos solo en esto — Supabase/Postgres guarda el texto tal cual,
 * así que cualquier componente que renderice estos campos debe hacerlo como
 * texto plano de React (nunca con dangerouslySetInnerHTML).
 */
export function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/<[^>]*>/g, '').trim();
}

export function validateProduct(product) {
  const errors = {};

  if (!sanitizeText(product.name)) errors.name = 'El nombre es obligatorio.';
  if (!sanitizeText(product.sku)) errors.sku = 'El SKU es obligatorio.';
  if (!product.category) errors.category = 'Selecciona una categoría.';
  if (!product.price || Number(product.price) <= 0) errors.price = 'El precio debe ser mayor a 0.';
  if (product.stock === '' || Number(product.stock) < 0 || !Number.isFinite(Number(product.stock))) {
    errors.stock = 'El stock debe ser 0 o mayor.';
  }
  if (product.description && product.description.length > 500) {
    errors.description = 'La descripción no puede superar 500 caracteres.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function sanitizeProductInput(product) {
  return {
    ...product,
    name: sanitizeText(product.name),
    sku: sanitizeText(product.sku),
    description: sanitizeText(product.description),
  };
}
