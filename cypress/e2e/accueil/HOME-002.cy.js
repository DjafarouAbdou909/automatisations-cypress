// HOME-002 — Navigation principale : « Envoyer de l'argent » mène à /envoyer, retour accueil, « Historique » à /historique.
import { skipIfMissing } from '../../support/app';

it('HOME-002 - Navigation principale : Envoyer et Historique', function () {
  skipIfMissing(this, 'APP_URL', 'APP_USER', 'APP_PASSWORD');
  cy.uiLoginWithEnv('customer');

  // Envoyer de l'argent par le bouton central.
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .findByRole('link', { name: "Envoyer de l'argent" })
    .click();
  cy.location('pathname').should('eq', '/envoyer');
  cy.findByRole('heading', { name: "Envoyer de l'argent" }).should('be.visible');

  // Retour à l'accueil puis historique.
  cy.findByRole('link', { name: 'Fermer' }).click();
  cy.location('pathname').should('eq', '/');
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .findByRole('link', { name: 'Historique' })
    .click();
  cy.location('pathname').should('eq', '/historique');
  cy.findByRole('heading', { name: 'Historique' }).should('be.visible');
});
