export function formatPrice(n) {
  const num = Number(n) || 0;
  return '$' + num.toLocaleString('es-CO');
}
