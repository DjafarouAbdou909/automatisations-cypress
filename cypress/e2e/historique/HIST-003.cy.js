// HIST-003 — Les filtres Entrées / Sorties restreignent la liste aux mouvements correspondants.
import { skipIfMissing } from '../../support/app';

it('HIST-003 - Filtres Entrées et Sorties', function () {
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

  // Sorties : uniquement le transfert émis, le dépôt disparaît.
  cy.findByRole('button', { name: 'Sorties' }).click();
  cy.findByRole('button', { name: 'Sorties' }).should('have.attr', 'aria-pressed', 'true');
  cy.findByRole('button', { name: 'Entrées' }).should('have.attr', 'aria-pressed', 'false');
  cy.findByRole('link', { name: /Koffi Yao/ }).should('be.visible');
  cy.findByRole('link', { name: /Dépôt/ }).should('not.exist');

  // Entrées : uniquement le dépôt, le transfert disparaît.
  cy.findByRole('button', { name: 'Entrées' }).click();
  cy.findByRole('button', { name: 'Entrées' }).should('have.attr', 'aria-pressed', 'true');
  cy.findByRole('button', { name: 'Sorties' }).should('have.attr', 'aria-pressed', 'false');
  cy.findByRole('link', { name: /Dépôt/ })
    .should('be.visible')
    .invoke('text')
    .should('match', /\+\s*20\s*000\s*XOF/);
  cy.findByRole('link', { name: /Koffi Yao/ }).should('not.exist');
});
