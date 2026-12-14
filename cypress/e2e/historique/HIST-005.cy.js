// HIST-005 — Une recherche sans correspondance affiche l'état vide dédié.
import { skipIfMissing } from '../../support/app';

it('HIST-005 - Recherche sans résultat', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa' }).then((sender) => {
    cy.uiLogin(sender.phone, sender.password);
  });
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .should('be.visible')
    .findByRole('link', { name: 'Historique' })
    .click();
  cy.location('pathname').should('eq', '/historique');

  // Le dépôt de 20 000 XOF existe, mais ne correspond pas à la recherche.
  cy.findByRole('link', { name: /Dépôt/ }).should('be.visible');

  cy.findByRole('searchbox', { name: 'Rechercher une opération' }).type('introuvable-xyz');
  cy.contains('Aucune opération ne correspond à cette recherche.').should('be.visible');
  cy.findByRole('link', { name: /Dépôt/ }).should('not.exist');
});
