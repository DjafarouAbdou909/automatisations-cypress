// TRX-001 — Envoi nominal avec motif : destinataire, montant, confirmation, reçu.
import { skipIfMissing } from '../../support/app';

function pressKeys(...keys) {
  keys.forEach((key) => cy.findByRole('button', { name: key }).click());
}

it('TRX-001 - Envoi valide avec motif, confirmation puis reçu', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa' }).as('sender');
  cy.apiRegister({ firstName: 'Koffi' }).as('recipient');

  cy.get('@sender').then((sender) => {
    cy.uiLogin(sender.phone, sender.password);
    cy.contains('Bonjour,').should('be.visible');
    cy.get('header').contains(sender.firstName).should('be.visible');
  });

  // Étape 1 : destinataire, par le bouton central de la navigation principale.
  cy.findByRole('navigation', { name: 'Navigation principale' }).should('be.visible');
  cy.findByRole('link', { name: "Envoyer de l'argent" }).click();
  cy.location('pathname').should('eq', '/envoyer');
  cy.get('@recipient').then((recipient) => cy.get('input[name="phone"]').type(recipient.phone));
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/montant');

  // Étape 2 : montant au pavé numérique + motif.
  pressKeys('1', '000');
  cy.get('input[name="description"]').type('Remboursement QA');
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/confirmation');

  // Étape 3 : récapitulatif.
  cy.contains('Remboursement QA').should('be.visible');
  cy.contains(/1\s*000\s*XOF/).should('be.visible');

  // Curseur : la touche Entrée confirme (chemin clavier prévu par le composant).
  cy.findByRole('button', { name: /Envoyer 1\s*000.*à/ }).confirmWithKeyboard();

  // Étape 4 : reçu.
  cy.findByRole('heading', { name: 'Transfert effectué' }).should('be.visible');
  cy.findByRole('article', { name: 'Reçu du transfert' })
    .should('be.visible')
    .within(() => {
      cy.findByText(/^TR[2-9A-HJ-NP-Z]{10}$/).should('be.visible');
      cy.findByText(/^0\s*XOF$/).should('be.visible');
    });

  // Vérification métier : les soldes réels ont bougé du bon montant.
  cy.get('@sender').then((sender) => {
    cy.apiWallet(sender.access).its('balance').then(Number).should('eq', 19000);
  });
  cy.get('@recipient').then((recipient) => {
    cy.apiWallet(recipient.access).its('balance').then(Number).should('eq', 1000);
  });
});
