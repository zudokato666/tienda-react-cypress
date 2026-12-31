/**
 * Datos de ejemplo de la demo. Productos, precios, usuarios y pedidos
 * son ficticios: sirven para mostrar cómo funciona la tienda.
 * Las fechas de los pedidos se calculan desde hoy para que el
 * resumen de ventas siempre tenga algo que mostrar.
 */

export const CUENTAS_DEMO = [
  { rol: 'Administrador', email: 'admin@ferreteria.demo', password: 'demo1234' },
  { rol: 'Empleado', email: 'empleado@ferreteria.demo', password: 'demo1234' },
  { rol: 'Cliente', email: 'cliente@ferreteria.demo', password: 'demo1234' },
];

const P = (sku, name, category, icon, price, stock, description, specs, visible = true) => ({
  sku,
  name,
  category,
  icon,
  price,
  stock,
  description,
  specs,
  visible,
  images: [],
});

const productos = [
  P('DEMO-HER-01', 'Taladro percutor 1/2" 750 W', 'herramientas', 'tool', 289000, 6,
    'Taladro percutor reversible con mandril de 13 mm. Producto de ejemplo.',
    [['Potencia', '750 W'], ['Mandril', '13 mm'], ['Incluye', 'Maletín']]),
  P('DEMO-HER-02', 'Juego de destornilladores x6', 'herramientas', 'tool', 45000, 18,
    'Puntas de pala y estrella con mango antideslizante. Producto de ejemplo.',
    [['Piezas', '6'], ['Material', 'Cromo vanadio']]),
  P('DEMO-HER-03', 'Flexómetro 5 m', 'herramientas', 'tool', 22000, 3,
    'Cinta métrica con freno y gancho magnético. Producto de ejemplo.',
    [['Largo', '5 m'], ['Ancho de cinta', '19 mm']]),
  P('DEMO-CON-01', 'Cemento gris 50 kg', 'construccion', 'brick', 32000, 40,
    'Cemento de uso general para obra y mampostería. Producto de ejemplo.',
    [['Presentación', 'Bulto 50 kg'], ['Uso', 'General']]),
  P('DEMO-CON-02', 'Arena de pega (bulto)', 'construccion', 'brick', 9000, 25,
    'Arena lavada para pega y pañete. Producto de ejemplo.',
    [['Presentación', 'Bulto'], ['Uso', 'Pega y pañete']]),
  P('DEMO-PIN-01', 'Pintura vinilo tipo 1 · galón', 'pintura', 'paint', 68000, 12,
    'Vinilo lavable para interior y exterior, acabado mate. Producto de ejemplo.',
    [['Presentación', '1 galón'], ['Acabado', 'Mate']]),
  P('DEMO-PIN-02', 'Kit de brochas y rodillo', 'pintura', 'paint', 35000, 9,
    'Dos brochas, un rodillo y bandeja. Producto de ejemplo.',
    [['Piezas', '4'], ['Incluye', 'Bandeja']]),
  P('DEMO-PLO-01', 'Tubo PVC presión 1/2" × 6 m', 'plomeria', 'pipe', 18000, 30,
    'Tubería para instalaciones de agua. Producto de ejemplo.',
    [['Diámetro', '1/2"'], ['Largo', '6 m']]),
  P('DEMO-PLO-02', 'Llave de paso 1/2"', 'plomeria', 'pipe', 27000, 0,
    'Llave de paso de cuarto de vuelta. Producto de ejemplo.',
    [['Diámetro', '1/2"'], ['Cierre', '1/4 de vuelta']]),
  P('DEMO-ELE-01', 'Cable eléctrico N.º 12 · rollo 100 m', 'electricidad', 'bolt', 210000, 4,
    'Cable de cobre para instalaciones residenciales. Producto de ejemplo.',
    [['Calibre', '12 AWG'], ['Largo', '100 m']]),
  P('DEMO-ELE-02', 'Toma doble con polo a tierra', 'electricidad', 'bolt', 9500, 50,
    'Tomacorriente doble para empotrar. Producto de ejemplo.',
    [['Tipo', 'Doble'], ['Instalación', 'Empotrar']]),
  P('DEMO-FER-01', 'Tornillo drywall 6 × 1" · caja ×100', 'ferreteria', 'wrench', 12000, 60,
    'Tornillo punta fina para drywall. Producto de ejemplo.',
    [['Medida', '6 × 1"'], ['Cantidad', '100']]),
  P('DEMO-FER-02', 'Candado de seguridad 50 mm', 'ferreteria', 'wrench', 38000, 7,
    'Candado de cuerpo macizo con tres llaves. Producto de ejemplo.',
    [['Ancho', '50 mm'], ['Llaves', '3']]),
  P('DEMO-SEG-01', 'Guantes de carnaza (par)', 'seguridad', 'shield', 14000, 20,
    'Guantes de trabajo reforzados. Producto de ejemplo.',
    [['Talla', 'Única'], ['Material', 'Carnaza']]),
  P('DEMO-SEG-02', 'Gafas de seguridad', 'seguridad', 'shield', 11000, 15,
    'Lente claro antiempañante. Producto de ejemplo.',
    [['Lente', 'Claro'], ['Protección', 'UV']]),
  P('DEMO-JAR-01', 'Manguera de jardín 15 m', 'jardin', 'leaf', 54000, 5,
    'Manguera flexible con acoples. Producto de ejemplo.',
    [['Largo', '15 m'], ['Incluye', 'Acoples']]),
  P('DEMO-JAR-02', 'Escoba multiusos', 'jardin', 'leaf', 13000, 0,
    'Producto oculto del catálogo para mostrar la opción de ocultar. Producto de ejemplo.',
    [['Uso', 'Interior y exterior']], false),
];

const permisosVacios = {
  can_create_product: false,
  can_edit_product: false,
  can_toggle_visibility: false,
  can_manage_stock: false,
};

export function datosIniciales() {
  const dia = 24 * 60 * 60 * 1000;
  const hace = (dias, horas = 0) => new Date(Date.now() - dias * dia - horas * 3600 * 1000).toISOString();

  const products = productos.map((p, i) => ({ id: `prod-${i + 1}`, created_at: hace(30, i), ...p }));

  const users = [
    { id: 'u-admin', email: CUENTAS_DEMO[0].email, password: CUENTAS_DEMO[0].password, confirmado: true },
    { id: 'u-empleado', email: CUENTAS_DEMO[1].email, password: CUENTAS_DEMO[1].password, confirmado: true },
    { id: 'u-cliente', email: CUENTAS_DEMO[2].email, password: CUENTAS_DEMO[2].password, confirmado: true },
  ];

  const base = { phone_country_code: '+57', phone_country_iso: 'CO', accepted_privacy_policy: true };
  const profiles = [
    { id: 'u-admin', email: users[0].email, full_name: 'Administrador de ejemplo', role: 'admin_principal', phone_number: '', ...base, ...permisosVacios, created_at: hace(40) },
    { id: 'u-empleado', email: users[1].email, full_name: 'Empleado de ejemplo', role: 'empleado', phone_number: '', ...base, ...permisosVacios, can_manage_stock: true, can_toggle_visibility: true, created_at: hace(35) },
    { id: 'u-cliente', email: users[2].email, full_name: 'Cliente de ejemplo', role: 'cliente', phone_number: '3000000000', ...base, ...permisosVacios, created_at: hace(20) },
  ];

  // Pedidos de ejemplo: [producto, cantidad][], días atrás, estados recorridos
  const plan = [
    [[[0, 1], [13, 2]], 18, ['en_proceso', 'aceptada']],
    [[[3, 6], [4, 6]], 12, ['en_proceso', 'aceptada']],
    [[[5, 2], [6, 1]], 7, ['en_proceso', 'aceptada']],
    [[[9, 1]], 5, ['denegada']],
    [[[7, 4], [11, 2]], 2, ['en_proceso']],
    [[[1, 1], [14, 2]], 0, []],
  ];

  const orders = [];
  const order_items = [];
  const order_history = [];
  let seq = 1000;

  plan.forEach(([lineas, dias, estados], n) => {
    const id = `ped-${n + 1}`;
    const creado = hace(dias, 3);
    const items = lineas.map(([pi, cant], k) => {
      const p = products[pi];
      return {
        id: `${id}-i${k + 1}`,
        order_id: id,
        product_id: p.id,
        product_name: p.name,
        product_sku: p.sku,
        product_image: null,
        unit_price: p.price,
        quantity: cant,
        subtotal: p.price * cant,
      };
    });
    let anterior = 'pendiente';
    estados.forEach((estado, k) => {
      order_history.push({
        id: `${id}-h${k + 1}`,
        order_id: id,
        changed_by: 'u-admin',
        previous_status: anterior,
        new_status: estado,
        is_correction: false,
        changed_at: hace(dias, 2 - k * 0.5),
      });
      anterior = estado;
    });
    seq += 1;
    orders.push({
      id,
      order_number: seq,
      user_id: 'u-cliente',
      status: anterior,
      total: items.reduce((a, i) => a + i.subtotal, 0),
      created_at: creado,
      updated_at: creado,
    });
    order_items.push(...items);
  });

  return { products, users, profiles, orders, order_items, order_history, session: null, seq };
}
