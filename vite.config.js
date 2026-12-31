import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { tienda } from './src/data/tienda.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Escribe en index.html el título y las etiquetas SEO de src/data/tienda.js
const datosDelNegocio = {
  name: 'datos-del-negocio',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html
        .replaceAll('%NOMBRE%', esc(tienda.nombre))
        .replaceAll('%SEO_TITULO%', esc(tienda.seo.titulo))
        .replaceAll('%SEO_DESCRIPCION%', esc(tienda.seo.descripcion))
        .replaceAll('%COLOR%', esc(tienda.colores.principal))
        .replaceAll('%LOGO%', esc(tienda.logo)),
  },
};

export default defineConfig({
  plugins: [react(), datosDelNegocio],
});
