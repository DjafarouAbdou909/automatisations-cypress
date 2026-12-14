// ACL-002 — Opérateur connecté : la route client / le renvoie vers l'espace opérateur.
import { skipIfMissing } from '../../support/app';

it('ACL-002 - Opérateur : / renvoie vers /operateur', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.uiLoginWithEnv('operator');
  cy.visit('/');
  cy.location('pathname').should('match', /^\/operateur/);
  // La console opérateur est bien affichée.
  cy.findByRole('navigation', { name: 'Espace opérateur' }).should('be.visible');
});
