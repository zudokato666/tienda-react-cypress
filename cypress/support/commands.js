import { CUENTAS_DEMO } from '../../src/services/demo/datosDemo';

export const CLAVE_DB = 'tienda-demo-v1';

// Abre una ruta con los datos iniciales y sin dejar salir a WhatsApp.
// `prepararDb` permite arrancar con una base distinta a la de siempre.
Cypress.Commands.add('abrirTienda', (ruta = '/', prepararDb) => {
  cy.visit(ruta, {
    onBeforeLoad(win) {
      if (prepararDb) win.localStorage.setItem(CLAVE_DB, JSON.stringify(prepararDb));
      cy.stub(win, 'open').as('ventana');
    },
  });
});

// Inicia sesión por el formulario, como lo haría una persona.
Cypress.Commands.add('iniciarSesion', (rol) => {
  const cuenta = CUENTAS_DEMO.find((c) => c.rol === rol);
  cy.get('input[type="email"]').type(cuenta.email);
  cy.get('input[type="password"]').type(cuenta.password, { log: false });
  cy.contains('button', 'Ingresar').click();
});

Cypress.Commands.add('tarjeta', (nombre) => cy.contains('.fc-card', nombre));

Cypress.Commands.add('stockDe', (sku) =>
  cy
    .window()
    .then((win) => JSON.parse(win.localStorage.getItem(CLAVE_DB)).products.find((p) => p.sku === sku).stock)
);
