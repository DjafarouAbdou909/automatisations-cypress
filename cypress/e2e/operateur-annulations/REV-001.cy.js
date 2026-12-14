// REV-001 — Recherche d'un transfert par la référence communiquée par l'abonné.
import { skipIfMissing } from '../../support/app';

it("REV-001 - Recherche d'un transfert par sa référence", function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa', lastName: 'Kone' }).as('sender');
  cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' }).as('recipient');
  cy.get('@sender').then((sender) => {
    cy.get('@recipient').then((recipient) => {
      cy.apiTransfer(sender.access, recipient.phone, 1000, 'Loyer QA').as('transfer');
    });
  });

  cy.uiLoginWithEnv('operator');
  cy.visit('/operateur/annulations');
  cy.findByRole('heading', { name: 'Annulations' }).should('be.visible');
  cy.get('@transfer').then((transfer) => {
    cy.get('input[name="reference"]').type(transfer.reference);
  });
  cy.findByRole('button', { name: 'Rechercher' }).click();

  // Fiche du transfert retrouvé, avec émetteur, destinataire et montant.
  cy.get('@sender').then((sender) => {
    cy.get('@recipient').then((recipient) => {
      cy.get('@transfer').then((transfer) => cy.findByRole('article', { name: `Transfert ${transfer.reference}` }))
        .should('be.visible')
        .and('contain.text', 'Effectué')
        .and('contain.text', 'Émetteur')
        .and('contain.text', `${sender.firstName} ${sender.lastName}`)
        .and('contain.text', 'Destinataire')
        .and('contain.text', `${recipient.firstName} ${recipient.lastName}`)
        .invoke('text')
        .should('match', /1\s*000\s*XOF/);
    });
  });
});
