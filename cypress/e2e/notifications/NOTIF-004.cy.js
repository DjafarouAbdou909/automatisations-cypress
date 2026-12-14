// NOTIF-004 — Ouvrir une notification de transfert mène à l'historique filtré et la marque lue.
import { skipIfMissing } from '../../support/app';

it("NOTIF-004 - Ouvrir une notification de transfert mène à l'historique et la marque lue", function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' }).as('recipient');
  cy.get('@recipient').then((recipient) => {
    cy.createFundedCustomer({ balance: 20000, firstName: 'Awa', lastName: 'Kone' })
      .then((sender) => cy.apiTransfer(sender.access, recipient.phone, 1000, 'Remboursement QA'))
      .as('transfer');

    cy.waitForNotifications(recipient.access, ['transfer_received']).then((notifications) => {
      const received = notifications.find((notification) => notification.type === 'transfer_received');
      expect(received.read_at).to.be.null;
      cy.wrap(received).as('received');
    });
    cy.uiLogin(recipient.phone, recipient.password);
  });
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .findByRole('link', { name: /^Notifications/ })
    .click();
  cy.location('pathname').should('eq', '/notifications');

  cy.findByRole('button', { name: /^Argent reçu/ }).click();

  // La notification pointe vers l'historique filtré sur sa référence.
  cy.get('@transfer').then((transfer) => {
    cy.url().should('match', new RegExp(`/historique\\?recherche=${encodeURIComponent(transfer.reference)}$`));
    cy.findByRole('searchbox', { name: 'Rechercher une opération' }).should('have.value', transfer.reference);
  });

  // Côté API, la notification est désormais lue.
  cy.get('@recipient').then((recipient) => {
    cy.get('@received').then((received) => {
      cy.pollUntil(
        () => cy.apiNotifications(recipient.access),
        (notifications) => {
          const target = notifications.find((notification) => notification.id === received.id);
          return Boolean(target && target.read_at);
        },
        { timeout: 15_000 },
      );
    });
  });
});
