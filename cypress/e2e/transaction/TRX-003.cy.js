// TRX-003 — Montant inférieur au minimum : message de règle et bouton Continuer désactivé.
import { skipIfMissing } from '../../support/app';

function pressKeys(...keys) {
  keys.forEach((key) => cy.findByRole('button', { name: key }).click());
}

it('TRX-003 - Montant inférieur au minimum refusé avant confirmation', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.createFundedCustomer({ balance: 20000, firstName: 'Awa' }).as('sender');
  cy.apiRegister({ firstName: 'Koffi', lastName: 'Yao' }).as('recipient');
  cy.get('@sender').then((sender) => cy.uiLogin(sender.phone, sender.password));

  cy.findByRole('navigation', { name: 'Navigation principale' }).should('be.visible');
  cy.findByRole('link', { name: "Envoyer de l'argent" }).click();
  cy.location('pathname').should('eq', '/envoyer');
  cy.get('@recipient').then((recipient) => cy.get('input[name="phone"]').type(recipient.phone));
  cy.findByRole('button', { name: 'Continuer' }).click();
  cy.location('pathname').should('eq', '/envoyer/montant');

  // Pavé numérique : « 5 » puis « 0 » => 50 XOF, sous le minimum de 100 XOF.
  pressKeys('5', '0');

  cy.findByText(/^Le montant minimum d'un transfert est 100\s*XOF\.$/).should('be.visible');
  cy.findByRole('button', { name: 'Continuer' }).should('be.disabled');
  cy.location('pathname').should('eq', '/envoyer/montant');
});
