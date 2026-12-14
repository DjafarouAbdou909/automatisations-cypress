// NOTIF-003 — « Tout lire » : le badge disparaît et le compteur de non-lus revient à zéro.
import { skipIfMissing } from '../../support/app';

it('NOTIF-003 - « Tout lire » efface le badge et remet le compteur à zéro', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.apiRegister({ firstName: 'Qa', lastName: 'ToutLire' }).as('user');
  cy.get('@user').then((user) => {
    cy.operatorToken().then((operator) => cy.apiDeposit(operator, user.phone, 2000));
    cy.waitForNotifications(user.access, ['welcome', 'deposit_received']);
    cy.uiLogin(user.phone, user.password);
  });
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .findByRole('link', { name: /^Notifications/ })
    .click();
  cy.location('pathname').should('eq', '/notifications');

  cy.findByRole('button', { name: 'Tout lire' }).should('be.visible').click();

  // Le bouton et le badge de non-lus disparaissent, le chip « Non lues » perd son compteur.
  cy.findByRole('button', { name: 'Tout lire' }).should('not.exist');
  cy.findByRole('link', { name: /^Notifications, / }).should('not.exist');
  cy.findByRole('button', { name: 'Non lues' }).should('be.visible');

  // Vérification métier : plus aucune non-lue côté API.
  cy.get('@user').then((user) => {
    cy.pollUntil(
      () => cy.api('GET', '/api/v1/notifications/unread-count', { token: user.access }),
      (body) => body.unread === 0,
      { timeout: 15_000 },
    );
    cy.apiNotifications(user.access).then((notifications) => {
      expect(notifications.length).to.be.greaterThan(0);
      expect(notifications.every((notification) => notification.read_at !== null)).to.eq(true);
    });
  });

  // De retour sur l'accueil, aucun badge non-lus n'est affiché.
  cy.findByRole('navigation', { name: 'Navigation principale' })
    .findByRole('link', { name: /^Accueil/ })
    .click();
  cy.findByRole('link', { name: /^Notifications, / }).should('not.exist');
});
