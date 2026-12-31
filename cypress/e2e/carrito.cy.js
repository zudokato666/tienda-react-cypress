describe('Carrito', () => {
  beforeEach(() => cy.abrirTienda('/catalogo'));

  it('suma cantidades y calcula el total', () => {
    cy.tarjeta('Cemento gris').contains('button', 'Agregar').click();
    cy.tarjeta('Gafas de seguridad').contains('button', 'Agregar').click();
    cy.get('.pc-cart').should('contain', '2').click();
    cy.contains('.cart-item', 'Cemento gris').contains('button', '+').click();
    cy.contains('.cart-item', 'Cemento gris').find('.qty-val').should('have.text', '2');
    // 2 × 32.000 + 11.000
    cy.get('.total-row').should('contain', '75.000');
  });

  it('quita un producto y vuelve a quedar vacío', () => {
    cy.tarjeta('Cemento gris').contains('button', 'Agregar').click();
    cy.get('.pc-cart').click();
    cy.contains('button', 'QUITAR').click();
    cy.contains('Tu carrito está vacío').should('be.visible');
    cy.get('.whatsapp-btn').should('be.disabled');
  });

  it('no deja pedir más unidades que el stock', () => {
    // El flexómetro tiene 3 unidades
    cy.tarjeta('Flexómetro').find('.fc-add').click().click().click();
    cy.tarjeta('Flexómetro').find('.fc-add').should('be.disabled').and('have.text', 'Sin más stock');
    cy.get('.pc-cart').click();
    cy.contains('.cart-item', 'Flexómetro').contains('button', '+').should('be.disabled');
  });

  it('sin sesión, abre WhatsApp con el detalle del pedido', () => {
    cy.tarjeta('Cemento gris').contains('button', 'Agregar').click();
    cy.get('.pc-cart').click();
    cy.get('.whatsapp-btn').click();
    cy.get('@ventana')
      .should('have.been.calledOnce')
      .its('firstCall.args.0')
      .then((url) => {
        const mensaje = new URL(url).searchParams.get('text');
        expect(mensaje).to.contain('Cemento gris 50 kg (DEMO-CON-01)');
        expect(mensaje).to.contain('32.000');
        expect(mensaje).not.to.contain('Pedido #');
      });
  });
});
