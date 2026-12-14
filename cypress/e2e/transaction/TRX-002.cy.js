// TRX-002 — Envoi sans motif : le récapitulatif affiche « — » et le reçu n'a pas de ligne motif.
import { skipIfMissing, withText } from '../../support/app';

it('TRX-002 - Envoi sans motif : récapitulatif « — » et reçu sans motif', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa' }).as('sender');
  cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' }).as('recipient');
  cy.get('@sender').then((sender) => cy.uiLogin(sender.phone, sender.password));

  // Étape 1 : destinataire.
  cy.findByRole('navigation', { name: 'Navigation principale' }).should('be.visible');
  cy.findByRole('link', { name: "Envoyer de l'argent" }).click();
  cy.location('pathname').should('eq', '/envoyer');
  cy.get('@recipient').then((recipient) => cy.get('input[name="phone"]').type(recipient.phone));
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/montant');

  // Étape 2 : montant 1 000 XOF via le préréglage (libellé à espaces insécables).
  cy.findByRole('button', { name: /^1\s*000$/ }).click();
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/confirmation');

  // Étape 3 : le motif vide est rendu « — ».
  cy.findAllByRole('definition').filter(withText(/^—$/)).should('be.visible');
  cy.findByRole('button', { name: /Envoyer 1\s*000.*à/ }).should('be.visible');

  // Curseur de confirmation : validation au clavier.
  cy.findByRole('button', { name: /Envoyer 1\s*000.*à/ }).confirmWithKeyboard();

  // Étape 4 : reçu sans ligne « Motif ».
  cy.findByRole('heading', { name: 'Transfert effectué' }).should('be.visible');
  cy.findByRole('article', { name: 'Reçu du transfert' })
    .should('be.visible')
    .within(() => {
      cy.findByText('Motif').should('not.exist');
      cy.findByText(/^1\s*000\s*XOF$/).should('be.visible');
    });

  // Vérification métier : les soldes réels ont bougé du bon montant.
  cy.get('@sender').then((sender) => {
    cy.apiWallet(sender.access).its('balance').then(Number).should('eq', 19000);
  });
  cy.get('@recipient').then((recipient) => {
    cy.apiWallet(recipient.access).its('balance').then(Number).should('eq', 1000);
  });
});
