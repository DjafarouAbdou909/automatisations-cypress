// NOTIF-001 — Inscription, dépôt opérateur et transfert reçu alimentent la boîte de notifications.
import { skipIfMissing } from '../../support/app';

it('NOTIF-001 - Inscription, dépôt et transfert reçu créent les notifications du domaine', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' }).then((recipient) => {
    cy.createFundedCustomer({ balance: 20000, firstName: 'Awa', lastName: 'Kone' }).then((sender) => {
      // Dépôt opérateur puis transfert reçu d'un autre compte.
      cy.apiDeposit(sender.operatorToken, recipient.phone, 5000);
      cy.apiTransfer(sender.access, recipient.phone, 1000, 'Remboursement QA');
    });

    // Les notifications naissent du traitement asynchrone de l'outbox : on attend les types du domaine.
    cy.waitForNotifications(recipient.access, ['welcome', 'deposit_received', 'transfer_received']);

    cy.uiLogin(recipient.phone, recipient.password);
    cy.contains('Bonjour,').should('be.visible');
    cy.get('header').contains(recipient.firstName).should('be.visible');
  });
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .findByRole('link', { name: /^Notifications/ })
    .click();
  cy.location('pathname').should('eq', '/notifications');

  // Libellés réels du domaine.
  cy.findAllByRole('listitem').should('have.length', 3);
  cy.findByText('Bienvenue sur Orange Money').should('be.visible');
  cy.findByText('Dépôt reçu').should('be.visible');
  cy.findByText('Argent reçu').should('be.visible');
  cy.contains(/Votre compte est créé et votre wallet est prêt à recevoir de l'argent\./).should('be.visible');
  cy.contains(/Vous avez reçu un dépôt de 5\s*000\s*XOF\./).should('be.visible');
});
