// HIST-002 — Une ligne de transfert ouvre le détail sur /historique/:id.
import { skipIfMissing } from '../../support/app';

it("HIST-002 - Ouvre le détail d'un transfert envoyé", function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa' }).then((sender) => {
    cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' })
      .then((recipient) => cy.apiTransfer(sender.access, recipient.phone, 1000))
      .as('transfer');

    // L'identifiant du mouvement (distinct de celui du transfert) est fourni par l'API.
    cy.apiMovements(sender.access).then((movements) => {
      const movement = movements.find((item) => item.type === 'transfer_sent');
      expect(movement).to.exist;
      cy.wrap(movement).as('movement');
    });
    cy.uiLogin(sender.phone, sender.password);
  });
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .should('be.visible')
    .findByRole('link', { name: 'Historique' })
    .click();
  cy.location('pathname').should('eq', '/historique');

  cy.findByRole('link', { name: /Koffi Yao/ }).click();
  cy.get('@movement').then((movement) => {
    cy.location('pathname').should('eq', `/historique/${movement.id}`);
  });

  cy.get('@transfer').then((transfer) => {
    cy.findByRole('article', { name: "Détail de l'opération" })
      .should('be.visible')
      .within(() => {
        cy.contains('Transfert envoyé').should('be.visible');
        cy.findByText(transfer.reference).should('be.visible');
        cy.contains("Solde après l'opération").should('be.visible');
      })
      .invoke('text')
      .should('match', /19\s*000\s*XOF/);
  });
});
