/**
 * ============================================================
 *  CLIENTE DE DEMOSTRACIÓN (reemplaza a Supabase en la demo)
 * ============================================================
 * Imita la parte del cliente de Supabase que usa la plantilla
 * (consultas, sesión y "tiempo real"), pero guarda todo en el
 * navegador de quien visita la demo (localStorage). No hay servidor,
 * no se envían correos y nada sale del dispositivo.
 *
 * Reglas que en la versión real viven en la base de datos (permisos
 * por rol, transiciones de pedidos y ajuste de stock) se reproducen
 * aquí de forma simplificada para que el panel se comporte igual.
 */
import { datosIniciales } from './datosDemo';

const CLAVE = 'tienda-demo-v1';
const STAFF = ['admin_principal', 'admin', 'empleado'];

// ---------- Almacenamiento ----------
let db = cargar();

function cargar() {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) return JSON.parse(guardado);
  } catch {
    // sin almacenamiento (modo privado, etc.): se trabaja en memoria
  }
  return datosIniciales();
}

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(db));
  } catch {
    // si no cabe o está bloqueado, la demo sigue en memoria
  }
}

export function reiniciarDemo() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    // nada que borrar
  }
  db = datosIniciales();
}

const nuevoId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);

const ahora = () => new Date().toISOString();
const copia = (x) => JSON.parse(JSON.stringify(x));
const fallo = (message) => ({ message });

// ---------- Sesión ----------
function usuarioActual() {
  const id = db.session?.userId;
  return id ? db.users.find((u) => u.id === id) || null : null;
}
function perfilActual() {
  const u = usuarioActual();
  return u ? db.profiles.find((p) => p.id === u.id) || null : null;
}
function sesion() {
  const u = usuarioActual();
  return u ? { user: { id: u.id, email: u.email }, access_token: 'demo' } : null;
}

const oyentesAuth = new Set();
function avisarAuth(evento) {
  const s = sesion();
  oyentesAuth.forEach((cb) => setTimeout(() => cb(evento, s), 0));
}

// ---------- "Tiempo real" ----------
const canales = new Set();
function avisarTabla(tabla) {
  canales.forEach((c) => {
    c.oyentes.forEach(({ table, cb }) => {
      if (table === tabla) setTimeout(() => cb({ table: tabla }), 0);
    });
  });
}

// ---------- Relaciones (lo que en Supabase se pide con select('*, x(*)')) ----------
function perfilCorto(id) {
  const p = db.profiles.find((x) => x.id === id);
  return p
    ? {
        full_name: p.full_name,
        phone_country_code: p.phone_country_code,
        phone_number: p.phone_number,
        phone_country_iso: p.phone_country_iso,
      }
    : null;
}

function enriquecer(tabla, fila) {
  if (tabla === 'orders') {
    return {
      ...fila,
      order_items: db.order_items.filter((i) => i.order_id === fila.id),
      profiles: perfilCorto(fila.user_id),
      order_history: db.order_history
        .filter((h) => h.order_id === fila.id)
        .map((h) => ({ ...h, profiles: perfilCorto(h.changed_by) })),
    };
  }
  if (tabla === 'order_history') {
    const o = db.orders.find((x) => x.id === fila.order_id);
    return { ...fila, orders: o ? { order_number: o.order_number } : null, profiles: perfilCorto(fila.changed_by) };
  }
  return fila;
}

// ---------- Permisos (versión simplificada de las políticas RLS) ----------
function puedeVer(tabla, fila, perfil) {
  const staff = perfil && STAFF.includes(perfil.role);
  if (tabla === 'products') return staff || fila.visible;
  if (tabla === 'orders') return staff || (perfil && fila.user_id === perfil.id);
  if (tabla === 'order_items') {
    const o = db.orders.find((x) => x.id === fila.order_id);
    return staff || (perfil && o && o.user_id === perfil.id);
  }
  if (tabla === 'profiles') return staff || (perfil && fila.id === perfil.id);
  if (tabla === 'order_history') return staff;
  return false;
}

function revisarEscrituraProducto(perfil, antes, cambios) {
  if (!perfil || !STAFF.includes(perfil.role)) throw fallo('No tienes permiso para modificar productos.');
  if (perfil.role !== 'empleado') return;
  if (!antes && !perfil.can_create_product) throw fallo('Tu usuario no tiene permiso para crear productos.');
  if (antes) {
    if ('visible' in cambios && cambios.visible !== antes.visible && !perfil.can_toggle_visibility)
      throw fallo('Tu usuario no tiene permiso para ocultar o mostrar productos.');
    if ('stock' in cambios && cambios.stock !== antes.stock && !perfil.can_manage_stock)
      throw fallo('Tu usuario no tiene permiso para cambiar el stock.');
    const otros = Object.keys(cambios).filter((k) => !['visible', 'stock'].includes(k));
    if (otros.some((k) => JSON.stringify(cambios[k]) !== JSON.stringify(antes[k])) && !perfil.can_edit_product)
      throw fallo('Tu usuario no tiene permiso para editar productos.');
  }
}

// Transiciones de pedidos y stock (igual que el trigger de la base de datos real)
function cambiarEstadoPedido(pedido, nuevo, perfil) {
  const viejo = pedido.status;
  if (viejo === nuevo) return;

  const esCliente = perfil && !STAFF.includes(perfil.role);
  if (esCliente && !(pedido.user_id === perfil.id && viejo === 'pendiente' && nuevo === 'denegada'))
    throw fallo('Solo puedes cancelar tus pedidos mientras estén pendientes.');

  const normal =
    (viejo === 'pendiente' && nuevo === 'en_proceso') ||
    (viejo === 'pendiente' && nuevo === 'denegada') ||
    (viejo === 'en_proceso' && nuevo === 'aceptada') ||
    (viejo === 'en_proceso' && nuevo === 'denegada');
  let correccion = false;
  if (!normal) {
    if (perfil?.role === 'admin_principal') correccion = true;
    else throw fallo(`Transición de estado no permitida: ${viejo} → ${nuevo}`);
  }

  const descontadoAntes = ['en_proceso', 'aceptada'].includes(viejo);
  const descontadoDespues = ['en_proceso', 'aceptada'].includes(nuevo);
  const items = db.order_items.filter((i) => i.order_id === pedido.id);

  if (!descontadoAntes && descontadoDespues) {
    for (const it of items) {
      const p = db.products.find((x) => x.id === it.product_id);
      if (p && (p.stock ?? 0) < it.quantity)
        throw fallo(`Stock insuficiente para "${it.product_name}": disponible ${p.stock ?? 0}, solicitado ${it.quantity}`);
    }
    items.forEach((it) => {
      const p = db.products.find((x) => x.id === it.product_id);
      if (p) p.stock -= it.quantity;
    });
  } else if (descontadoAntes && !descontadoDespues) {
    items.forEach((it) => {
      const p = db.products.find((x) => x.id === it.product_id);
      if (p) p.stock += it.quantity;
    });
  }

  pedido.status = nuevo;
  pedido.updated_at = ahora();
  db.order_history.push({
    id: nuevoId(),
    order_id: pedido.id,
    changed_by: perfil?.id || null,
    previous_status: viejo,
    new_status: nuevo,
    is_correction: correccion,
    changed_at: ahora(),
  });
  avisarTabla('products');
  avisarTabla('order_history');
}

// ---------- Constructor de consultas ----------
class Consulta {
  constructor(tabla) {
    this.tabla = tabla;
    this.op = 'select';
    this.filtros = [];
    this.orden = null;
    this.unico = false;
    this.soloConteo = false;
    this.conConteo = false;
    this.datos = null;
  }
  select(_columnas, opciones = {}) {
    if (this.op === 'select') {
      this.soloConteo = Boolean(opciones.head);
      this.conConteo = opciones.count === 'exact';
    }
    return this;
  }
  insert(filas) {
    this.op = 'insert';
    this.datos = Array.isArray(filas) ? filas : [filas];
    return this;
  }
  update(cambios) {
    this.op = 'update';
    this.datos = cambios;
    return this;
  }
  delete() {
    this.op = 'delete';
    return this;
  }
  eq(col, valor) {
    this.filtros.push((f) => String(f[col]) === String(valor));
    return this;
  }
  order(col, { ascending = true } = {}) {
    this.orden = { col, ascending };
    return this;
  }
  single() {
    this.unico = true;
    return this;
  }
  then(resolver, rechazar) {
    let resultado;
    try {
      resultado = { data: this.ejecutar(), error: null, count: this.conteo ?? null };
    } catch (e) {
      resultado = { data: null, error: e?.message ? e : fallo(String(e)), count: null };
    }
    // Pequeña espera para que la interfaz muestre sus estados de "cargando…"
    return new Promise((r) => setTimeout(() => r(resultado), 120)).then(resolver, rechazar);
  }

  filas() {
    return (db[this.tabla] || []).filter((f) => this.filtros.every((fn) => fn(f)));
  }

  ejecutar() {
    const perfil = perfilActual();
    const t = this.tabla;
    if (!db[t]) throw fallo(`Tabla desconocida en la demo: ${t}`);

    if (this.op === 'select') {
      let filas = this.filas().filter((f) => puedeVer(t, f, perfil));
      if (this.orden) {
        const { col, ascending } = this.orden;
        filas = [...filas].sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (ascending ? 1 : -1));
      }
      this.conteo = filas.length;
      if (this.soloConteo) return null;
      const salida = filas.map((f) => copia(enriquecer(t, f)));
      return this.finalizar(salida);
    }

    if (this.op === 'insert') {
      const creadas = this.datos.map((fila) => {
        if (t === 'products') revisarEscrituraProducto(perfil, null, fila);
        if ((t === 'orders' || t === 'order_items') && !perfil) throw fallo('Inicia sesión para registrar el pedido.');
        const nueva = { id: nuevoId(), created_at: ahora(), ...fila };
        if (t === 'products') {
          nueva.images ??= [];
          nueva.specs ??= [];
          nueva.visible ??= true;
          nueva.stock ??= 0;
        }
        if (t === 'orders') {
          db.seq = (db.seq || 1000) + 1;
          nueva.order_number = db.seq;
          nueva.status ??= 'pendiente';
          nueva.updated_at = nueva.created_at;
        }
        db[t].push(nueva);
        return nueva;
      });
      guardar();
      avisarTabla(t);
      return this.finalizar(copia(creadas));
    }

    if (this.op === 'update') {
      const objetivo = this.filas();
      objetivo.forEach((fila) => {
        if (t === 'products') revisarEscrituraProducto(perfil, fila, this.datos);
        if (t === 'profiles') {
          const propio = perfil && fila.id === perfil.id;
          const esAdmin = perfil && ['admin_principal', 'admin'].includes(perfil.role);
          if (!propio && !esAdmin) throw fallo('No tienes permiso para modificar este usuario.');
          if ('role' in this.datos && perfil.role !== 'admin_principal' && this.datos.role !== fila.role) {
            if (!(perfil.role === 'admin' && ['empleado', 'cliente'].includes(this.datos.role) && fila.role !== 'admin_principal'))
              throw fallo('Solo el Admin Principal puede cambiar ese rol.');
          }
          if (this.datos.role === 'admin_principal' && fila.role !== 'admin_principal')
            throw fallo('No se puede asignar el rol de Admin Principal.');
        }
        if (t === 'orders' && 'status' in this.datos) cambiarEstadoPedido(fila, this.datos.status, perfil);
        const { status: _s, ...resto } = this.datos;
        Object.assign(fila, t === 'orders' ? resto : this.datos);
      });
      guardar();
      avisarTabla(t);
      return this.finalizar(copia(objetivo));
    }

    if (this.op === 'delete') {
      if (t === 'products' && (!perfil || !['admin_principal', 'admin'].includes(perfil.role)))
        throw fallo('Solo un administrador puede eliminar productos.');
      const borrar = new Set(this.filas().map((f) => f.id));
      db[t] = db[t].filter((f) => !borrar.has(f.id));
      guardar();
      avisarTabla(t);
      return null;
    }
    return null;
  }

  finalizar(filas) {
    if (!this.unico) return filas;
    if (filas.length === 0) throw fallo('No se encontró el registro.');
    return filas[0];
  }
}

// ---------- Autenticación ----------
const auth = {
  async signInWithPassword({ email, password }) {
    const u = db.users.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!u || u.password !== password) return { data: {}, error: fallo('Correo o contraseña incorrectos.') };
    if (!u.confirmado) return { data: {}, error: fallo('Email not confirmed') };
    db.session = { userId: u.id };
    guardar();
    avisarAuth('SIGNED_IN');
    return { data: { session: sesion(), user: { id: u.id, email: u.email } }, error: null };
  },
  async signUp({ email, password, options }) {
    const correo = String(email).trim().toLowerCase();
    if (db.users.some((x) => x.email.toLowerCase() === correo))
      return { data: {}, error: fallo('Ya existe una cuenta con ese correo.') };
    const id = nuevoId();
    db.users.push({ id, email: correo, password, confirmado: false });
    db.profiles.push({
      id,
      email: correo,
      full_name: options?.data?.full_name || '',
      role: 'cliente',
      phone_country_code: '+57',
      phone_country_iso: 'CO',
      phone_number: '',
      accepted_privacy_policy: Boolean(options?.data?.accepted_privacy_policy),
      accepted_privacy_policy_at: options?.data?.accepted_privacy_policy_at || null,
      can_create_product: false,
      can_edit_product: false,
      can_toggle_visibility: false,
      can_manage_stock: false,
      created_at: ahora(),
    });
    guardar();
    avisarTabla('profiles');
    return { data: { user: { id, email: correo }, session: null }, error: null };
  },
  async verifyOtp({ email, token }) {
    const u = db.users.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!u || String(token).trim() !== CODIGO_DEMO)
      return { data: {}, error: fallo(`Código incorrecto. En la demo el código es ${CODIGO_DEMO}.`) };
    u.confirmado = true;
    db.session = { userId: u.id };
    guardar();
    avisarAuth('SIGNED_IN');
    return { data: { session: sesion() }, error: null };
  },
  async resend() {
    return { data: {}, error: null };
  },
  async signOut() {
    db.session = null;
    guardar();
    avisarAuth('SIGNED_OUT');
    return { error: null };
  },
  async getSession() {
    return { data: { session: sesion() }, error: null };
  },
  async getUser() {
    const s = sesion();
    return { data: { user: s ? s.user : null }, error: null };
  },
  onAuthStateChange(cb) {
    oyentesAuth.add(cb);
    return { data: { subscription: { unsubscribe: () => oyentesAuth.delete(cb) } } };
  },
  async resetPasswordForEmail() {
    // En la demo no se envían correos.
    return { data: {}, error: null };
  },
  async updateUser({ password }) {
    const u = usuarioActual();
    if (!u) return { data: {}, error: fallo('No hay sesión activa.') };
    if (password) u.password = password;
    guardar();
    return { data: { user: { id: u.id, email: u.email } }, error: null };
  },
};

export const CODIGO_DEMO = '123456';

export const clienteDemo = {
  from: (tabla) => new Consulta(tabla),
  auth,
  channel() {
    const canal = {
      oyentes: [],
      on(_tipo, { table }, cb) {
        canal.oyentes.push({ table, cb });
        return canal;
      },
      subscribe() {
        canales.add(canal);
        return canal;
      },
    };
    return canal;
  },
  removeChannel(canal) {
    canales.delete(canal);
  },
};
