import { formatPrice } from './formatPrice';
import { findCountryByIso } from '../data/countries';
import { tienda } from '../data/tienda';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || tienda.whatsapp;

// DEMO: el mensaje llega al autor; se marca como prueba para no confundirlo con un pedido real.
function abrirWhatsapp(msg) {
  const texto = tienda.esDemo ? `[Prueba desde la demo ${tienda.nombre}]\n${msg}` : msg;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener,noreferrer');
}

export function cartEntries(cart, products) {
  return Object.entries(cart)
    .map(([id, qty]) => {
      const product = products.find((p) => String(p.id) === String(id));
      return product ? { ...product, qty } : null;
    })
    .filter(Boolean);
}

export function cartTotal(entries) {
  return entries.reduce((acc, e) => acc + e.qty * e.price, 0);
}

/**
 * Encabezado con los datos del cliente. Solo se incluye lo que
 * realmente existe: si alguien escribe sin haber iniciado sesión, o
 * sin teléfono guardado, el mensaje sale limpio en vez de decir
 * "sin nombre" o "sin registrar".
 */
function clientLine(profile) {
  if (!profile) return '';

  const lines = [];
  if (profile.full_name) lines.push(`Cliente: ${profile.full_name}`);
  if (profile.phone_number) {
    const country = findCountryByIso(profile.phone_country_iso);
    lines.push(`Teléfono: ${country.code} ${profile.phone_number}`);
  }

  return lines.length > 0 ? lines.join('\n') + '\n\n' : '';
}

export function sendCartToWhatsapp(entries, profile, orderNumber) {
  if (entries.length === 0) return;
  const total = cartTotal(entries);

  let msg = clientLine(profile);
  if (orderNumber) msg += `Pedido #${orderNumber}\n\n`;
  msg += `Hola, quiero más información sobre estos productos de ${tienda.nombre}:\n\n`;
  entries.forEach((e) => {
    msg += `• ${e.name} (${e.sku}) — cant. ${e.qty} — ${formatPrice(e.price * e.qty)}\n`;
  });
  msg += `\nTotal estimado: ${formatPrice(total)}`;

  abrirWhatsapp(msg);
}

export function sendSingleToWhatsapp(product, profile) {
  const msg =
    clientLine(profile) +
    `Hola, quiero más información sobre: ${product.name} (${product.sku}) — ${formatPrice(product.price)}`;
  abrirWhatsapp(msg);
}

export function sendGeneralContactToWhatsapp(profile) {
  const msg = clientLine(profile) + `Hola, quiero más información sobre ${tienda.nombre}`;
  abrirWhatsapp(msg);
}