// AUTH-005 — Contexte sans session : /profil redirige vers /connexion.
import { skipIfMissing } from '../../support/app';

it('AUTH-005 - Accès sans session à /profil redirigé', function () {
  skipIfMissing(this, 'APP_URL');
  cy.visit('/profil');
  cy.location('pathname').should('eq', '/connexion');
  cy.findByRole('form', { name: 'Connexion' }).should('be.visible');
});
