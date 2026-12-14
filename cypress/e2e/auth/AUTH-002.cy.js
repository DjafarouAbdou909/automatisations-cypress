// AUTH-002 — Mot de passe volontairement faux : message exact et maintien sur /connexion.
import { newPassword, setting, skipIfMissing } from '../../support/app';

it('AUTH-002 - Mot de passe erroné : message et maintien sur /connexion', function () {
  skipIfMissing(this, 'APP_URL', 'APP_USER', 'APP_PASSWORD');
  cy.visit('/connexion');
  cy.get('input[name="phone"]').type(setting('APP_USER'));
  // Mot de passe aléatoire : jamais un identifiant réel.
  cy.get('input[name="password"]').type(newPassword(), { log: false });
  cy.findByRole('button', { name: 'Se connecter' }).click();
  cy.findAllByRole('alert')
    .filter(':contains("Numéro de téléphone ou mot de passe incorrect.")')
    .should('be.visible');
  cy.location('pathname').should('eq', '/connexion');
});
