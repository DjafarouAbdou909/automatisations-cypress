// NOTIF-002 — Badge de non-lus sur l'accueil, puis filtre « Non lues » sur la boîte.
import { skipIfMissing } from '../../support/app';

it("NOTIF-002 - Badge de non-lus sur l'accueil puis filtre « Non lues »", function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.apiRegister({ firstName: 'Qa', lastName: 'Badge' }).then((user) => {
    cy.operatorToken().then((operator) => cy.apiDeposit(operator, user.phone, 3000));
    cy.waitForNotifications(user.access, ['welcome', 'deposit_received']).then((notifications) => {
      // Une seule non-lue : la bienvenue est marquée lue avant l'ouverture de la session UI.
      const welcome = notifications.find((notification) => notification.type === 'welcome');
      cy.api('POST', `/api/v1/notifications/${welcome.id}/read`, { token: user.access });
    });
    cy.uiLogin(user.phone, user.password);
  });

  cy.findAllByRole('link', { name: /^Notifications, \d+ non lue/ })
    .first()
    .should('be.visible')
    .and('have.attr', 'aria-label')
    .and('match', /^Notifications, 1 non lue/);
  cy.findAllByRole('link', { name: /^Notifications, \d+ non lue/ })
    .first()
    .should('contain.text', '1')
    .click();
  cy.location('pathname').should('eq', '/notifications');

  cy.findByRole('button', { name: /^Non lues/ }).should('have.attr', 'aria-pressed', 'false').click();
  cy.findByRole('button', { name: /^Non lues/ }).should('have.attr', 'aria-pressed', 'true');

  // Le filtre ne rend que des non-lues : la bienvenue lue disparaît, la ligne restante porte data-unread.
  cy.findAllByRole('listitem').should('have.length', 1);
  cy.get('li button:not([data-unread])').should('not.exist');
  cy.findByText('Dépôt reçu').should('be.visible');
  cy.findByText('Bienvenue sur Orange Money').should('not.exist');
});
