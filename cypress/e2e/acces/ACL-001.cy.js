// ACL-001 — Abonné connecté : la route opérateur /operateur le renvoie sur l'accueil client.
import { skipIfMissing } from '../../support/app';

it('ACL-001 - Abonné : /operateur renvoie vers l’accueil', function () {
  skipIfMissing(this, 'APP_URL', 'APP_USER', 'APP_PASSWORD');
  cy.uiLoginWithEnv('customer');
  cy.visit('/operateur');
  cy.location('pathname').should('eq', '/');
  // L'espace opérateur n'est pas affiché à l'abonné.
  cy.findByRole('navigation', { name: 'Espace opérateur' }).should('not.exist');
});
