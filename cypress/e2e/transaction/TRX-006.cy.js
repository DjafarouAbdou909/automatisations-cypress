// TRX-006 — Destinataire non inscrit : la confirmation est refusée par le serveur (recipient_not_found).
import { randomLocalPhone, skipIfMissing, toE164 } from '../../support/app';

it('TRX-006 - Destinataire non inscrit refusé à la confirmation', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  const unknownPhone = randomLocalPhone();
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa' }).then((sender) => {
    cy.uiLogin(sender.phone, sender.password);
  });

  cy.findByRole('navigation', { name: 'Navigation principale' }).should('be.visible');
  cy.findByRole('link', { name: "Envoyer de l'argent" }).click();
  cy.location('pathname').should('eq', '/envoyer');
  cy.get('input[name="phone"]').type(unknownPhone);
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/montant');

  cy.findByRole('button', { name: /^1\s*000$/ }).click();
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/confirmation');

  // Le refus serveur est intercepté pour vérifier le code d'erreur du contrat.
  cy.intercept('POST', '**/api/v1/transfers').as('transfer');
  cy.findByRole('button', { name: /Envoyer 1\s*000.*à/ }).confirmWithKeyboard();
  cy.wait('@transfer').then(({ response }) => {
    expect(response.statusCode).to.eq(422);
    expect(response.body.code).to.eq('recipient_not_found');
  });

  cy.findByRole('alert')
    .should('be.visible')
    .and('contain.text', 'Destinataire introuvable')
    .and('contain.text', `Aucun wallet n'est associé au numéro ${toE164(unknownPhone)}.`);
  cy.location('pathname').should('eq', '/envoyer/confirmation');
});
