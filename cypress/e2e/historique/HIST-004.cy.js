// HIST-004 — La recherche filtre par nom du destinataire puis par référence du transfert.
import { skipIfMissing } from '../../support/app';

const NO_MATCH = 'Aucune opération ne correspond à cette recherche.';

it('HIST-004 - Recherche par destinataire et par référence', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa' }).then((sender) => {
    cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' })
      .then((recipient) => cy.apiTransfer(sender.access, recipient.phone, 1000))
      .as('transfer');
    cy.uiLogin(sender.phone, sender.password);
  });
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .should('be.visible')
    .findByRole('link', { name: 'Historique' })
    .click();
  cy.location('pathname').should('eq', '/historique');

  // Par nom du destinataire : une seule ligne pertinente (le dépôt est exclu).
  cy.findByRole('searchbox', { name: 'Rechercher une opération' }).type('Koffi');
  cy.findAllByRole('link', { name: /Koffi Yao/ }).should('have.length', 1);
  cy.findByRole('link', { name: /Dépôt/ }).should('not.exist');
  cy.contains(NO_MATCH).should('not.exist');

  // Par référence du transfert : même ligne conservée.
  cy.get('@transfer').then((transfer) => {
    cy.findByRole('searchbox', { name: 'Rechercher une opération' }).clear().type(transfer.reference);
  });
  cy.findAllByRole('link', { name: /Koffi Yao/ }).should('have.length', 1);
  cy.findByRole('link', { name: /Dépôt/ }).should('not.exist');
  cy.contains(NO_MATCH).should('not.exist');
});
