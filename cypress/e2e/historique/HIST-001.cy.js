// HIST-001 — L'historique affiche le dépôt et le transfert, avec un montant signé + et un −.
import { skipIfMissing } from '../../support/app';

it('HIST-001 - Historique : dépôt et transfert avec montants signés', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa' }).then((sender) => {
    cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' }).then((recipient) => {
      cy.apiTransfer(sender.access, recipient.phone, 1000);
    });
    cy.uiLogin(sender.phone, sender.password);
  });
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .should('be.visible')
    .findByRole('link', { name: 'Historique' })
    .click();
  cy.location('pathname').should('eq', '/historique');
  cy.findByRole('heading', { name: 'Historique' }).should('be.visible');

  // Dépôt de 20 000 XOF : crédit affiché avec un « + ».
  cy.findByRole('link', { name: /Dépôt/ })
    .should('be.visible')
    .invoke('text')
    .should('match', /\+\s*20\s*000\s*XOF/);

  // Transfert de 1 000 XOF : libellé du destinataire et débit affiché avec un « − ».
  cy.findByRole('link', { name: /Koffi Yao/ })
    .should('be.visible')
    .invoke('text')
    .should('match', /−\s*1\s*000\s*XOF/);
});
