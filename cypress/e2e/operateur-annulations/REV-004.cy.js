// REV-004 — Un transfert déjà annulé est présenté sans action d'annulation possible.
import { skipIfMissing } from '../../support/app';

it('REV-004 - Transfert déjà annulé présenté sans action', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa', lastName: 'Kone' }).as('sender');
  cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' }).as('recipient');
  cy.get('@sender').then((sender) => {
    cy.get('@recipient').then((recipient) => {
      cy.apiTransfer(sender.access, recipient.phone, 2000, 'Loyer QA').as('transfer');
    });
  });

  // Annulation anticipée par l'API, avec le jeton de l'opérateur.
  cy.operatorToken().then((operator) => {
    cy.get('@transfer').then((transfer) => {
      cy.api('POST', `/api/v1/operations/transfers/${transfer.id}/reversal`, {
        token: operator,
        body: { reason: 'Annulé par API QA' },
      });
    });
  });

  cy.uiLoginWithEnv('operator');
  cy.visit('/operateur/annulations');
  cy.get('@transfer').then((transfer) => {
    cy.get('input[name="reference"]').type(transfer.reference);
  });
  cy.findByRole('button', { name: 'Rechercher' }).click();
  cy.get('@transfer').then((transfer) => cy.findByRole('article', { name: `Transfert ${transfer.reference}` }))
    .should('be.visible')
    .and('contain.text', "Date d'annulation")
    .find('[data-state="reversed"]')
    .should('have.text', 'Annulé');

  // Aucune action d'annulation n'est proposée sur cette fiche.
  cy.findByRole('button', { name: 'Annuler le transfert' }).should('not.exist');
  cy.get('input[name="reason"]').should('not.exist');
});
