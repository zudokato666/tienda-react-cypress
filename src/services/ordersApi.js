import { supabase } from './supabaseClient';

/**
 * Crea un pedido a partir del carrito, con sus items como snapshot
 * (nombre/precio tal como estaban al momento de pedir).
 */
export async function createOrder(entries, profile) {
  const total = entries.reduce((acc, e) => acc + e.qty * e.price, 0);

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert([{ user_id: profile.id, total, status: 'pendiente' }])
    .select()
    .single();
  if (orderError) throw orderError;

  const items = entries.map((e) => ({
    order_id: order.id,
    product_id: e.id,
    product_name: e.name,
    product_sku: e.sku,
    product_image: e.images && e.images[0] ? e.images[0] : null,
    unit_price: e.price,
    quantity: e.qty,
    subtotal: e.price * e.qty,
  }));

  const { error: itemsError } = await supabase.from('order_items').insert(items);
  if (itemsError) throw itemsError;

  return order;
}

/**
 * Pedidos del cliente actual (con sus items incluidos).
 */
export async function getMyOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/**
 * Todos los pedidos (solo personal): incluye items y datos del cliente.
 */
export async function getAllOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select(
      '*, order_items(*), profiles!user_id(full_name, phone_country_code, phone_number, phone_country_iso), order_history(new_status, changed_at, changed_by, profiles!changed_by(full_name))'
    )
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/**
 * Cambia el estado de un pedido. Toda la validación de transición
 * permitida y el ajuste de stock lo hace el trigger en la base de
 * datos — aquí solo se envía el nuevo estado.
 */
export async function updateOrderStatus(orderId, newStatus) {
  const { data, error } = await supabase
    .from('orders')
    .update({ status: newStatus })
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/**
 * Historial completo de cambios de UN pedido (quién, cuándo, de qué a qué).
 * Se usa en el modal de detalle dentro de la pantalla de Pedidos.
 */
export async function getOrderHistory(orderId) {
  const { data, error } = await supabase
    .from('order_history')
    .select('*, profiles!changed_by(full_name)')
    .eq('order_id', orderId)
    .order('changed_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

/**
 * Todo el historial de cambios de estado de TODOS los pedidos (solo
 * personal) — para la pantalla de Auditoría.
 */
export async function getAllOrderHistory() {
  const { data, error } = await supabase
    .from('order_history')
    .select('*, orders(order_number), profiles!changed_by(full_name)')
    .order('changed_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}
