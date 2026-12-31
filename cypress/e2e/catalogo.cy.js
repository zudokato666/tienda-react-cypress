import { datosIniciales } from '../../src/services/demo/datosDemo';

describe('Catálogo', () => {
  it('muestra solo los productos visibles', () => {
    cy.abrirTienda('/catalogo');
    cy.get('.fc-card').should('have.length', 16);
    cy.contains('.fc-card', 'Escoba multiusos').should('not.exist');
  });

  it('busca por nombre y por código', () => {
    cy.abrirTienda('/catalogo');
    cy.get('[aria-label="Buscar productos"]').type('taladro');
    cy.get('.fc-card').should('have.length', 1).and('contain', 'Taladro percutor');
    cy.get('[aria-label="Buscar productos"]').clear().type('DEMO-PIN');
    cy.get('.fc-card').should('have.length', 2);
  });

  it('avisa cuando no hay resultados y permite quitar los filtros', () => {
    cy.abrirTienda('/catalogo');
    cy.get('[aria-label="Buscar productos"]').type('zzz');
    cy.contains('Ningún producto coincide').should('be.visible');
    cy.contains('button', 'Quitar todos los filtros').click();
    cy.get('.fc-card').should('have.length', 16);
  });

  it('deja el filtro de categoría en la URL para poder compartirlo', () => {
    cy.abrirTienda('/catalogo?categoria=plomeria');
    cy.get('.fc-card').should('have.length', 2);
    cy.get('.fc-chip').should('have.length', 1).find('button').click();
    cy.location('search').should('not.contain', 'categoria');
    cy.get('.fc-card').should('have.length', 16);
  });

  it('oculta los agotados con "solo en stock"', () => {
    cy.abrirTienda('/catalogo');
    cy.tarjeta('Llave de paso').contains('button', 'Agotado').should('be.disabled');
    cy.contains('label', 'Mostrar solo lo que hay en stock').click();
    cy.get('.fc-card').should('have.length', 15);
    cy.contains('.fc-card', 'Llave de paso').should('not.exist');
  });

  it('ordena por precio de menor a mayor', () => {
    cy.abrirTienda('/catalogo');
    cy.get('[aria-label="Ordenar resultados"]').select('Precio: menor a mayor');
    cy.get('.fc-card').first().should('contain', 'Arena de pega');
    cy.get('.fc-price').then(($precios) => {
      const valores = [...$precios].map((el) => Number(el.textContent.replace(/\D/g, '')));
      expect(valores).to.deep.equal([...valores].sort((a, b) => a - b));
    });
  });

  // Regresión: un producto sin ícono propio rompía toda la página
  // porque `iconoDe` se usaba sin importarla.
  it('muestra un producto que no tiene ícono, también en la ficha y el carrito', () => {
    const db = datosIniciales();
    db.products[0].icon = null;
    cy.abrirTienda('/catalogo', db);
    cy.tarjeta('Taladro percutor').should('be.visible').contains('button', 'Agregar').click();
    cy.tarjeta('Taladro percutor').contains('Ver ficha técnica').click();
    cy.contains('Maletín').should('be.visible');
    cy.get('.cart-item').should('contain', 'Taladro percutor');
  });
});
