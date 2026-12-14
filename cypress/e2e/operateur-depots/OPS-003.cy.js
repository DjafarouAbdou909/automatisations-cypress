// OPS-003 — Un dépôt sans montant est refusé avec un message de saisie.
import { skipIfMissing } from '../../support/app';

it('OPS-003 - Dépôt sans montant refusé', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.apiRegister({ firstName: 'Qa', lastName: 'SansMontant' }).then((customer) => {
    cy.uiLoginWithEnv('operator');
    cy.visit('/operateur/depots');
    cy.get('input[name="phone"]').type(customer.phone);
  });
  cy.findAllByRole('status').filter(':contains("Titulaire :")').should('be.visible');

  // Le montant est laissé vide : la soumission doit être bloquée.
  cy.findByRole('button', { name: 'Créditer le wallet' }).click();

  cy.contains('Saisissez le montant du dépôt.').should('be.visible');
  cy.get('input[name="amount"]').should('have.attr', 'aria-invalid', 'true');
  cy.findByRole('button', { name: 'Confirmer le dépôt' }).should('not.exist');
});
