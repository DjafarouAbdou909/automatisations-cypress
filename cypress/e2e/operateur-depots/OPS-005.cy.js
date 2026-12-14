// OPS-005 — Un dépôt opérateur est visible par l'abonné après reconnexion.
import { skipIfMissing, withText } from '../../support/app';

it("OPS-005 - Dépôt visible par l'abonné après reconnexion", function () {
  skipIfMissing(this, 'APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
  cy.apiRegister({ firstName: 'Qa', lastName: 'Visible' }).as('customer');

  // Dépôt de 5 000 via l'interface opérateur, vers un compte créé pour le test.
  cy.get('@customer').then((customer) => {
    cy.uiLoginWithEnv('operator');
    cy.visit('/operateur/depots');
    cy.get('input[name="phone"]').type(customer.phone);
  });
  cy.findAllByRole('status').filter(':contains("Titulaire :")').should('be.visible');
  cy.get('input[name="amount"]').type('5000');
  cy.findByRole('button', { name: 'Créditer le wallet' }).click();
  cy.findByRole('group', { name: /^Créditer 5\s*000\s*XOF sur le wallet/ })
    .findByRole('button', { name: 'Confirmer le dépôt' })
    .click();
  cy.findAllByRole('status').filter(withText(/5\s*000\s*XOF crédités à/)).should('be.visible');

  cy.get('@customer').then((customer) => {
    cy.apiWallet(customer.access).its('balance').then(Number).should('eq', 5000);

    // Déconnexion de l'opérateur puis connexion avec le compte crédité.
    cy.findByRole('button', { name: 'Se déconnecter' }).click();
    cy.location('pathname').should('eq', '/connexion');
    cy.uiLogin(customer.phone, customer.password);
    cy.contains('Bonjour,').should('be.visible');
    cy.get('header').contains(customer.firstName).should('be.visible');
  });

  // Le solde affiché sur l'accueil reprend le crédit du dépôt.
  cy.findByRole('region', { name: 'Solde disponible' })
    .invoke('text')
    .should('match', /5\s*000\s*FCFA/);
});
