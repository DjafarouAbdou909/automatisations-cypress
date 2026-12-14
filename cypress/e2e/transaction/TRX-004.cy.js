// TRX-004 — Montant au-dessus du maximum : message de règle et bouton Continuer désactivé.
import { skipIfMissing } from '../../support/app';

function pressKeys(...keys) {
  keys.forEach((key) => cy.findByRole('button', { name: key }).click());
}

it('TRX-004 - Montant au-dessus du maximum refusé avant confirmation', function () {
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

  // Pavé numérique : 1 600 000 = « 1 », « 6 », « 000 », « 0 », « 0 ».
  pressKeys('1', '6', '000', '0', '0');

  cy.findByRole('status', { name: 'Montant à envoyer' })
    .invoke('text')
    .should('match', /1\s*600\s*000/);
  cy.findByText(/^Le montant maximum d'un transfert est 1\s*500\s*000\s*XOF\.$/).should('be.visible');
  cy.findByRole('button', { name: 'Continuer' }).should('be.disabled');
  cy.location('pathname').should('eq', '/envoyer/montant');
});
