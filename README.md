# Tienda en React con pruebas en Cypress

Tienda virtual de ejemplo con carrito, pedidos, inventario y panel por roles, cubierta con **20 pruebas de extremo a extremo en Cypress** que corren en GitHub Actions con cada cambio.

![Catálogo de la tienda](docs/captura.png)

## Qué cubren las pruebas

| Archivo | Qué comprueba |
|---|---|
| `catalogo.cy.js` | Búsqueda, filtros, orden por precio, agotados y productos ocultos |
| `carrito.cy.js` | Totales, límite por stock y mensaje de WhatsApp del pedido |
| `autenticacion.cy.js` | Registro con código, bloqueo tras 5 intentos y permisos por rol |
| `pedidos.cy.js` | El stock baja al procesar un pedido y vuelve al denegarlo |

**Un error que encontré preparando la suite:** un producto sin ícono rompía toda la página, porque se usaba una función sin importarla. Lo corregí y quedó una prueba de regresión que falla si vuelve a pasar.

## Cómo ejecutarlo

```bash
npm install
npm run build
npm test            # levanta la tienda y corre Cypress
```

- `npm run dev` abre la tienda en http://localhost:5590.
- Para escribir pruebas: `npm run preview` en una terminal y `npm run cypress` en otra.
- En `/login` hay botones para entrar como administrador, empleado o cliente.

## Decisiones técnicas

- **Sin servidor.** `src/services/demo/clienteDemo.js` imita el cliente de Supabase (consultas, sesión, tiempo real y permisos) y guarda todo en `localStorage`. Así cada prueba empieza con los mismos datos.
- **Inicio de sesión por la interfaz.** Las pruebas usan el formulario, como una persona.
- **WhatsApp interceptado.** Las pruebas revisan el texto del mensaje sin abrir la aplicación.

**Tecnologías:** React 18, React Router, Vite, Cypress 14, GitHub Actions, ExcelJS y jsPDF.

## Autor

Juan Pablo Hernández Tobón · Medellín, Colombia
[Portafolio](https://portafolio-juanpablo.vercel.app) · [LinkedIn](https://www.linkedin.com/in/juan-pablo-hernandez-tobon-455974342/)

> El negocio es ficticio: nombre, productos, precios y personas son de ejemplo.
