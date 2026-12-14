// AUTH-004 — Mot de passe vide : message d'erreur dédié, aucun appel d'authentification.
import { randomLocalPhone, skipIfMissing } from '../../support/app';

it('AUTH-004 - Mot de passe vide refusé', function () {
  skipIfMissing(this, 'APP_URL');
  cy.visit('/connexion');
  cy.get('input[name="phone"]').type(randomLocalPhone());
  cy.findByRole('button', { name: 'Se connecter' }).click();
  cy.findAllByRole('alert').filter(':contains("Saisissez votre mot de passe.")').should('be.visible');
  cy.location('pathname').should('eq', '/connexion');
});
