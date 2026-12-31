describe('Cuentas y permisos', () => {
  it('rechaza una contraseña incorrecta', () => {
    cy.abrirTienda('/login');
    cy.get('input[type="email"]').type('cliente@ferreteria.demo');
    cy.get('input[type="password"]').type('incorrecta');
    cy.contains('button', 'Ingresar').click();
    cy.contains('Correo o contraseña incorrectos').should('be.visible');
    cy.location('pathname').should('eq', '/login');
  });

  it('bloquea el acceso después de 5 intentos fallidos', () => {
    cy.abrirTienda('/login');
    cy.get('input[type="email"]').type('cliente@ferreteria.demo');
    cy.get('input[type="password"]').type('incorrecta');
    Cypress._.times(5, () => {
      cy.contains('button', 'Ingresar').click();
      cy.contains('Correo o contraseña incorrectos').should('be.visible');
    });
    cy.contains('button', 'Bloqueado temporalmente').should('be.disabled');
  });

  it('manda a iniciar sesión a quien entra al panel sin cuenta', () => {
    cy.abrirTienda('/admin/pedidos');
    cy.location('pathname').should('eq', '/login');
  });

  it('no deja entrar a un cliente al panel', () => {
    cy.abrirTienda('/login');
    cy.iniciarSesion('Cliente');
    cy.location('pathname').should('eq', '/cuenta');
    cy.visit('/admin/pedidos');
    cy.location('pathname').should('eq', '/cuenta');
  });

  it('lleva al administrador al panel', () => {
    cy.abrirTienda('/login');
    cy.iniciarSesion('Administrador');
    cy.location('pathname').should('eq', '/admin/resumen');
  });

  it('registra una cuenta nueva y la verifica con el código', () => {
    cy.abrirTienda('/registro');
    cy.contains('.admin-field', 'Nombre completo').find('input').type('Persona de Prueba');
    cy.contains('.admin-field', 'Correo').find('input').type('prueba@ejemplo.test');
    cy.get('input[type="password"]').first().type('prueba123');
    cy.get('input[type="password"]').last().type('otra-distinta');
    cy.get('#acceptPolicy').check();
    cy.contains('button', 'Crear cuenta').click();
    cy.contains('Las contraseñas no coinciden').should('be.visible');

    cy.get('input[type="password"]').last().clear().type('prueba123');
    cy.contains('button', 'Crear cuenta').click();
    cy.location('pathname').should('eq', '/verificar');

    cy.get('input[inputmode="numeric"]').type('000000');
    cy.contains('button', 'Verificar código').click();
    cy.contains('Código incorrecto').should('be.visible');

    cy.get('input[inputmode="numeric"]').clear().type('123456');
    cy.contains('button', 'Verificar código').click();
    cy.location('pathname').should('eq', '/cuenta');
    cy.contains('Persona de Prueba').should('be.visible');
  });
});
