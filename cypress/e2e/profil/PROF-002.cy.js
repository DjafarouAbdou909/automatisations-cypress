// PROF-002 — Choix du thème sombre : data-theme appliqué et conservé après rechargement.
import { skipIfMissing } from '../../support/app';

function storedTheme() {
  return cy.window().then((win) => win.localStorage.getItem('oms.theme'));
}

it('PROF-002 - Choix du thème sombre persistant après rechargement', function () {
  skipIfMissing(this, 'APP_URL');
  cy.apiRegister({ firstName: 'Qa', lastName: 'Theme' }).then((user) => {
    cy.uiLogin(user.phone, user.password);
  });
  cy.visit('/profil');
  cy.findByRole('heading', { name: 'Profil' }).should('be.visible');

  // applyTheme pose data-theme sur <html> et retient le choix dans oms.theme.
  cy.findByRole('button', { name: 'Sombre' }).click();
  cy.findByRole('button', { name: 'Sombre' }).should('have.attr', 'aria-pressed', 'true');
  cy.get('html').should('have.attr', 'data-theme', 'dark');
  storedTheme().should('eq', 'dark');

  // Persistance : au rechargement, le thème retenu est rejoué au démarrage.
  cy.reload();
  cy.findByRole('heading', { name: 'Profil' }).should('be.visible');
  cy.get('html').should('have.attr', 'data-theme', 'dark');
  cy.findByRole('button', { name: 'Sombre' }).should('have.attr', 'aria-pressed', 'true');
  storedTheme().should('eq', 'dark');

  // Retour au thème clair.
  cy.findByRole('button', { name: 'Clair' }).click();
  cy.findByRole('button', { name: 'Clair' }).should('have.attr', 'aria-pressed', 'true');
  cy.get('html').should('have.attr', 'data-theme', 'light');
  storedTheme().should('eq', 'light');
});
