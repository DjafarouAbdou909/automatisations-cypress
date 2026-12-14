// REV-002 — Annulation nominale : motif, confirmation, statut « Annulé » et soldes restitués.
import { skipIfMissing, withText } from '../../support/app';

it('REV-002 - Annulation nominale avec motif, statut et soldes', function () {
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
  cy.get('@transfer').then((transfer) => {
    cy.get('input[name="reference"]').type(transfer.reference);
  });
  cy.findByRole('button', { name: 'Rechercher' }).click();
  cy.get('@transfer').then((transfer) => cy.findByRole('article', { name: `Transfert ${transfer.reference}` })).should('be.visible');

  // Motif, puis double confirmation de l'annulation définitive.
  cy.get('input[name="reason"]').type('Erreur de destinataire QA');
  cy.findByRole('button', { name: 'Annuler le transfert' }).click();
  cy.findByRole('group', { name: /^Annuler ce transfert de 1\s*000\s*XOF/ })
    .should('be.visible')
    .findByRole('button', { name: "Confirmer l'annulation" })
    .click();

  // Confirmation et statut mis à jour dans la fiche.
  cy.get('@transfer').then((transfer) => {
    cy.findAllByRole('status')
      .filter(withText(new RegExp(`Transfert ${transfer.reference} annulé`)))
      .should('be.visible')
      .and('contain.text', 'rendus à');
  });
  cy.get('@transfer').then((transfer) => cy.findByRole('article', { name: `Transfert ${transfer.reference}` })).findByText('Annulé').should('be.visible');

  // Vérification métier : statut reversed et soldes revenus à l'état initial.
  cy.get('@sender').then((sender) => {
    cy.get('@transfer').then((transfer) => {
      cy.api('GET', `/api/v1/operations/transfers?reference=${encodeURIComponent(transfer.reference)}`, {
        token: sender.operatorToken,
      }).then((results) => expect(results[0].status).to.eq('reversed'));
    });
    cy.apiWallet(sender.access).its('balance').then(Number).should('eq', 20000);
  });
  cy.get('@recipient').then((recipient) => {
    cy.apiWallet(recipient.access).its('balance').then(Number).should('eq', 0);
  });
});
