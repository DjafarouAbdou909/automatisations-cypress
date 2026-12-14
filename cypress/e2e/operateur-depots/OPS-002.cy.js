// OPS-002 — Un dépôt au-dessus du plafond (2 000 000 XOF) est refusé avant tout envoi.
import { skipIfMissing } from '../../support/app';

it('OPS-002 - Dépôt au-dessus du plafond refusé', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.apiRegister({ firstName: 'Qa', lastName: 'Plafond' }).as('customer');

  cy.get('@customer').then((customer) => {
    cy.uiLoginWithEnv('operator');
    cy.visit('/operateur/depots');
    cy.get('input[name="phone"]').type(customer.phone);
  });
  cy.findAllByRole('status').filter(':contains("Titulaire :")').should('be.visible');

  cy.get('input[name="amount"]').type('2500000');
  cy.get('input[name="amount"]').invoke('val').should('match', /^2\s*500\s*000$/);
  cy.findByRole('button', { name: 'Créditer le wallet' }).click();

  cy.contains(/Le montant maximum d'un dépôt est 2\s*000\s*000\s*XOF\./).should('be.visible');
  cy.get('input[name="amount"]').should('have.attr', 'aria-invalid', 'true');
  cy.findByRole('button', { name: 'Confirmer le dépôt' }).should('not.exist');

  // Aucun dépôt n'a été enregistré côté serveur.
  cy.get('@customer').then((customer) => {
    cy.apiWallet(customer.access).its('balance').then(Number).should('eq', 0);
  });
});
