const SKU_CEMENTO = 'DEMO-CON-01';

// Un cliente con sesión pide una unidad de cemento (stock inicial: 40).
function crearPedido() {
  cy.abrirTienda('/login');
  cy.iniciarSesion('Cliente');
  cy.location('pathname').should('eq', '/cuenta');
  cy.contains('.pc-nav-link', 'Catálogo').click();
  cy.tarjeta('Cemento gris').contains('button', 'Agregar').click();
  cy.get('.pc-cart').click();
  cy.get('.whatsapp-btn').click();
  cy.get('@ventana').should('have.been.calledOnce');
}

function entrarComoAdministrador() {
  cy.visit('/cuenta');
  cy.contains('button', 'Cerrar sesión').click();
  cy.location('pathname').should('eq', '/login');
  cy.iniciarSesion('Administrador');
  cy.location('pathname').should('eq', '/admin/resumen');
  cy.contains('button', 'Pedidos').click();
}

describe('Pedidos y stock', () => {
  it('el pedido del cliente queda con número y el carrito se vacía', () => {
    crearPedido();
    cy.get('@ventana')
      .its('firstCall.args.0')
      .then((url) => expect(new URL(url).searchParams.get('text')).to.contain('Pedido #1007'));
    cy.get('.pc-cart').should('contain', '0');
  });

  it('el stock baja al procesar el pedido y vuelve al denegarlo', () => {
    crearPedido();
    entrarComoAdministrador();

    cy.contains('tr', '#1007').should('contain', 'Pendiente');
    cy.stockDe(SKU_CEMENTO).should('eq', 40);

    cy.contains('tr', '#1007').contains('button', 'Marcar en proceso').click();
    cy.contains('tr', '#1007').find('.admin-badge').should('have.text', 'En proceso');
    cy.stockDe(SKU_CEMENTO).should('eq', 39);

    cy.contains('tr', '#1007').find('[title^="Denegar"]').click();
    cy.contains('tr', '#1007').find('.admin-badge').should('have.text', 'Denegada');
    cy.stockDe(SKU_CEMENTO).should('eq', 40);
  });

  it('filtra los pedidos por estado', () => {
    cy.abrirTienda('/login');
    cy.iniciarSesion('Administrador');
    cy.contains('button', 'Pedidos').click();
    cy.contains('.filter-btn', 'Denegada').click();
    cy.get('.admin-table tbody tr').should('have.length', 1).and('contain', '#1004');
  });
});
