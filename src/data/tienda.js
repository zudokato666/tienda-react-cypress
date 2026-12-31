/**
 * ============================================================
 *  CONFIGURACIÓN DEL NEGOCIO — el único archivo que se edita
 *  para montar la plantilla a un cliente nuevo.
 * ============================================================
 *
 * Todo lo que el cliente ve sale de aquí: nombre, colores, WhatsApp,
 * textos de la portada, categorías, horarios, mapa y SEO.
 * El logo va en /public (PNG o SVG, fondo transparente) y se indica en "logo".
 *
 * Este archivo también lo lee vite.config.js para escribir el <title> y las
 * etiquetas de Google/WhatsApp en index.html, así que debe seguir siendo
 * JavaScript plano (sin JSX ni import.meta).
 */
export const tienda = {
  // ---------- Identidad ----------
  nombre: 'Ferretería Demo',
  nombreCorto: 'Ferretería Demo',
  tipoNegocio: 'Tienda de ejemplo', // aparece bajo el logo y en la portada
  slug: 'ferreteria-demo', // nombre de los archivos que se exportan (PDF/Excel)

  // ---------- Proyecto de ejemplo ----------
  // Muestra la franja "Demo" y marca los mensajes de WhatsApp como prueba.
  esDemo: true,
  agencia: {
    nombre: 'Juan Pablo Hernández',
    url: 'https://portafolio-juanpablo.vercel.app',
  },
  logo: '/logo.svg', // archivo dentro de /public, p. ej. '/logo.png'

  // ---------- Contacto ----------
  // Código de país + número, sin +, espacios ni guiones.
  // (Si se define VITE_WHATSAPP_NUMBER en .env, esa variable gana.)
  whatsapp: '573137745750', // DEMO: llega a autor
  telefonoVisible: '', // vacío: no se muestra
  correo: '',
  direccion: 'Dirección de ejemplo',
  ciudad: 'Medellín, Antioquia',

  horarios: [
    { dias: 'Lunes a viernes', horas: '7:00 a.m. – 6:00 p.m.' },
    { dias: 'Sábados', horas: '7:00 a.m. – 4:00 p.m.' },
    { dias: 'Domingos y festivos', horas: 'Cerrado' },
  ],

  instagram: '',
  instagramHandle: '',

  // Mapa: déjalos vacíos y se generan solos a partir de la dirección.
  // Para mayor precisión pega aquí el iframe "Compartir > Insertar mapa"
  // de Google Maps (solo la URL del src) y el enlace de la ficha.
  // DEMO: punto genérico en Medellín (no es un negocio real)
  mapaEmbed: 'https://maps.google.com/maps?q=6.2476,-75.5658&z=14&output=embed',
  mapaLink: 'https://www.google.com/maps/search/?api=1&query=6.2476,-75.5658',
  comoLlegar: 'https://www.google.com/maps/dir/?api=1&destination=6.2476,-75.5658',

  // ---------- Colores ----------
  colores: {
    principal: '#0E8A6E', // botones, acentos
    principalOscuro: '#0A6B55', // hover de botones
    oscuro: '#12201C', // portada, franjas oscuras
    oscuro2: '#1C2F29',
    detalle: '#F2C14E', // cinta decorativa bajo la portada
  },

  // ---------- SEO (Google y vista previa en WhatsApp) ----------
  seo: {
    titulo: 'Ferretería Demo — Tienda virtual de ejemplo · Juan Pablo Hernández',
    descripcion:
      'Demo de tienda virtual: catálogo con stock, carrito que arma el pedido por WhatsApp y panel para administrar productos y pedidos. Datos de ejemplo.',
  },

  // ---------- Textos de la portada ----------
  portada: {
    // Cada elemento es una línea del título; el último va con letra de contorno.
    titulo: ['Si va para', 'la obra,', 'aquí está'],
    texto:
      'Así se vería la tienda virtual de tu negocio: catálogo con stock, carrito que arma el pedido por WhatsApp y un panel para manejar productos y pedidos. Productos y precios de ejemplo.',
    buscadorEtiqueta: 'Mostrador',
    buscadorPlaceholder: 'Taladro, cemento, tubo PVC…',
    // ids de categorías que salen como atajos bajo el buscador
    atajos: ['herramientas', 'construccion', 'pintura', 'electricidad'],
  },

  // Cuatro datos cortos en la franja bajo la portada
  datos: [
    { titulo: 'Catálogo', texto: '8 categorías de ejemplo' },
    { titulo: 'Asesoría', texto: 'Te decimos qué sirve' },
    { titulo: 'Stock', texto: 'Lo ves antes de venir' },
    { titulo: 'Entrega', texto: 'Recoges o coordinamos' },
  ],

  pasos: [
    {
      titulo: 'Mira qué hay',
      texto:
        'El catálogo muestra el stock real. Si dice que quedan tres, quedan tres — no te haces el viaje en vano.',
    },
    {
      titulo: 'Arma tu pedido',
      texto:
        'Agregas lo que necesitas al carrito. Puedes preguntar cantidades o rendimiento antes de decidir.',
    },
    {
      titulo: 'Confirmamos y lo tienes',
      texto:
        'Nos llega tu pedido, te confirmamos precio y disponibilidad por WhatsApp, y lo recoges o lo coordinamos.',
    },
  ],

  nosotros: {
    etiqueta: 'La ferretería',
    frase: 'Aquí va la historia de tu negocio.',
    parrafos: [
      'Este espacio es para contar quiénes son, qué venden y por qué comprarles. En la demo, las categorías, productos y precios son de ejemplo.',
      'Para probar el panel: entra en "Ingresar" con la cuenta de Administrador o Empleado. Puedes crear y ocultar productos, cambiar el stock y mover pedidos de estado; los cambios se guardan solo en tu navegador.',
    ],
    tituloLista: 'Lo que manejamos',
  },

  franjaFinal: {
    titulo: '¿No encuentras algo?',
    texto:
      'Manejamos más de lo que alcanza a estar publicado. Escríbenos qué necesitas y te decimos si lo tenemos o en cuánto lo conseguimos.',
  },

  // ---------- Categorías del catálogo ----------
  // id: sin espacios ni tildes (se guarda en la base de datos).
  // icon: uno de los iconos de src/components/shared/icons/ProductIcons.jsx
  //   Ferretería: tool, wrench, brick, paint, pipe, bolt, shield, leaf
  //   Tecnología: phone, headphones, monitor, speaker, glass, keyboard,
  //               watch, ssd, powerbank, case
  categorias: [
    { id: 'herramientas', label: 'Herramientas', icon: 'tool' },
    { id: 'construccion', label: 'Materiales de construcción', icon: 'brick' },
    { id: 'pintura', label: 'Pinturas y acabados', icon: 'paint' },
    { id: 'plomeria', label: 'Plomería', icon: 'pipe' },
    { id: 'electricidad', label: 'Eléctricos', icon: 'bolt' },
    { id: 'ferreteria', label: 'Ferretería general', icon: 'wrench' },
    { id: 'seguridad', label: 'Seguridad industrial', icon: 'shield' },
    { id: 'jardin', label: 'Jardín y aseo', icon: 'leaf' },
  ],
};

// Enlaces de mapa calculados desde la dirección cuando no se pegan a mano.
const destino = encodeURIComponent(`${tienda.direccion}, ${tienda.ciudad}`);
tienda.mapaEmbed ||= `https://maps.google.com/maps?q=${destino}&output=embed`;
tienda.mapaLink ||= `https://www.google.com/maps/search/?api=1&query=${destino}`;
tienda.comoLlegar ||= `https://www.google.com/maps/dir/?api=1&destination=${destino}`;
