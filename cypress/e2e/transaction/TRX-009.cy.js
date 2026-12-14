// TRX-009 — Plafond journalier : une tentative UI au-delà du plafond est refusée par le serveur.
// Cas conditionnel : activer APP_DAILY_LIMIT_TEST=1 (et TRANSFER_DAILY_LIMIT=3000000 côté API).
import { setting, skipIfMissing } from '../../support/app';

function pressKeys(...keys) {
  keys.forEach((key) => cy.findByRole('button', { name: key }).click());
}

it('TRX-009 - Plafond journalier dépassé refusé côté serveur', function () {
  if (String(setting('APP_DAILY_LIMIT_TEST')) !== '1') {
    // Activer APP_DAILY_LIMIT_TEST=1 pour ce cas.
    this.skip();
  }
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');

  // Tous les comptes nécessaires sont créés par l'API.
  cy.apiRegister({ firstName: 'Awa', lastName: 'Kone' }).as('sender');
  cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' }).as('firstRecipient');
  cy.apiRegister({ firstName: 'Mariam', lastName: 'Diallo' }).as('secondRecipient');

  cy.get('@sender').then((sender) => {
    // Deux dépôts opérateur : 2 000 000 + 1 100 000 = 3 100 000 XOF.
    cy.operatorToken().then((operator) => {
      cy.apiDeposit(operator, sender.phone, 2000000);
      cy.apiDeposit(operator, sender.phone, 1100000);
    });
    // Deux transferts API de 1 500 000 : le plafond de 3 000 000 est consommé (solde restant : 100 000).
    cy.get('@firstRecipient').then((first) => cy.apiTransfer(sender.access, first.phone, 1500000));
    cy.get('@secondRecipient').then((second) => cy.apiTransfer(sender.access, second.phone, 1500000));
    cy.uiLogin(sender.phone, sender.password);
  });

  cy.findByRole('navigation', { name: 'Navigation principale' }).should('be.visible');
  cy.findByRole('link', { name: "Envoyer de l'argent" }).click();
  cy.location('pathname').should('eq', '/envoyer');
  cy.get('@firstRecipient').then((first) => cy.get('input[name="phone"]').type(first.phone));
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/montant');

  // 100 XOF : montant valide, couvert par le solde, mais plafond journalier dépassé.
  pressKeys('1', '0', '0');
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/confirmation');

  cy.intercept('POST', '**/api/v1/transfers').as('transfer');
  cy.findByRole('button', { name: /Envoyer 100\s*XOF.*à/ }).confirmWithKeyboard();
  cy.wait('@transfer').then(({ response }) => {
    expect(response.statusCode).to.eq(422);
    expect(response.body.code).to.eq('daily_limit_exceeded');
  });

  cy.findByRole('alert')
    .should('be.visible')
    .and('contain.text', 'Plafond journalier atteint')
    .invoke('text')
    .should('match', /Le plafond journalier[\s\S]*serait dépassé/);
});
