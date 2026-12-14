// OPS-001 — Dépôt opérateur nominal : titulaire vérifié, confirmation, succès et solde.
import { skipIfMissing, withText } from '../../support/app';

it('OPS-001 - Dépôt opérateur nominal : titulaire, confirmation, succès et solde', function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.apiRegister({ firstName: 'Qa', lastName: 'Beneficiaire' }).as('customer');

  cy.uiLoginWithEnv('operator');
  cy.visit('/operateur/depots');
  cy.findByRole('heading', { name: 'Dépôts' }).should('be.visible');

  // Saisie du numéro : le titulaire est résolu par l'API opérateur.
  cy.get('@customer').then((customer) => {
    cy.get('input[name="phone"]').type(customer.phone);
    cy.findAllByRole('status').filter(':contains("Titulaire :")')
      .should('be.visible')
      .and('contain.text', `${customer.firstName} ${customer.lastName}`);
  });

  cy.get('input[name="amount"]').type('5000');
  cy.get('input[name="amount"]').invoke('val').should('match', /^5\s*000$/);

  // Étape de confirmation puis envoi.
  cy.findByRole('button', { name: 'Créditer le wallet' }).click();
  cy.findByRole('group', { name: /^Créditer 5\s*000\s*XOF sur le wallet/ })
    .should('be.visible')
    .findByRole('button', { name: 'Confirmer le dépôt' })
    .click();

  cy.findAllByRole('status').filter(withText(/5\s*000\s*XOF crédités à/)).should('be.visible');

  // Ligne ajoutée au tableau « Dépôts de la session ».
  cy.get('@customer').then((customer) => {
    cy.findByRole('table')
      .should('contain.text', `${customer.firstName} ${customer.lastName}`)
      .invoke('text')
      .should('match', /5\s*000\s*XOF/);

    // Vérification métier : le wallet a bien été crédité de 5 000.
    cy.apiWallet(customer.access).its('balance').then(Number).should('eq', 5000);
  });
});
